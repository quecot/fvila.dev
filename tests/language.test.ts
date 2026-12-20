import { expect, test } from 'bun:test';
import { experiments, projects } from '../src/data/projects';
import { home, languages } from '../src/data/site';
import { preferredLanguage } from '../worker/language';
import worker from '../worker';

for (const [header, expected] of [
  ['ca-ES,ca;q=0.9,en;q=0.8', 'es'], ['ja-JP', 'ja'], ['es-MX', 'es'],
  ['en-US,es;q=0.9', 'en'], ['fr,de', 'en'], ['', 'en'], ['ja;q=0', 'en'],
  ['es;q=0.4,ja;q=0.8', 'ja'], ['ca,ja', 'es'], ['de,en-GB;q=0.9,ca;q=0.7', 'en'],
]) test(header || 'no preference', () => expect(preferredLanguage(header)).toBe(expected));

const origin = 'https://www.fvila.dev';
function page(path: string, headers = {}) {
  const url = new URL(path, origin);
  const request = new Request(url, { headers: { Accept:'text/html', 'Accept-Language':'ca', ...headers } });
  return worker.fetch(request, { ASSETS: { fetch: async (asset: Request) => new Response(asset.url) } } as Env);
}

test('initial navigation retains query and redirects privately', async () => {
  const r = await page('/?view=list');
  expect(r.status).toBe(302);
  expect(r.headers.get('Location')).toBe(origin + '/es/?view=list');
  expect(r.headers.get('Cache-Control')).toContain('no-store');
  expect(r.headers.get('Vary')).toContain('Accept-Language');
});

test('language picker overrides browser', async () => {
  expect((await page('/', {Cookie:'fvila_lang=en'})).status).toBe(200);
  expect((await page('/', {Cookie:'x=1; fvila_lang=ja; other=0'})).headers.get('Location')).toBe(origin + '/ja/');
  expect((await page('/en/')).headers.get('Set-Cookie')).toContain('fvila_lang=en');
});

test('shared links keep the project and query when choosing a language', async () => {
  const path = '/work/yomi/?utm_source=x&ref=a%2Fb';
  const r = await page(path, { 'Accept-Language': 'ja-JP,en;q=0.8', Referer: 'https://t.co/' });
  expect(r.status).toBe(302);
  expect(r.headers.get('Location')).toBe(origin + '/ja' + path);
  expect(r.headers.get('Cache-Control')).toContain('no-store');
  expect(r.headers.get('Set-Cookie')).toBeNull();
  for (const { slug } of [...projects, ...experiments]) {
    const route = '/work/' + slug + '/';
    expect((await page(route)).headers.get('Location')).toBe(origin + '/es' + route);
  }
});

test('saved preference wins on direct visits and English stays on the same project', async () => {
  const path = '/work/yomi/';
  expect((await page(path, { Cookie: 'fvila_lang=ja' })).headers.get('Location')).toBe(origin + '/ja' + path);
  for (const headers of [{ Cookie: 'fvila_lang=en' }, { 'Accept-Language': 'fr' }, { 'Accept-Language': '' }]) {
    const r = await page(path, headers);
    expect(await r.text()).toBe(origin + path);
    expect(r.headers.get('Content-Language')).toBe('en');
    expect(r.headers.get('Cache-Control')).toContain('private');
    expect(r.headers.get('Vary')).toContain('Accept-Language');
    expect(r.headers.get('Vary')).toContain('Cookie');
  }
});

test('explicit translations and unknown projects bypass language detection', async () => {
  for (const path of ['/ja/', '/es/', '/es/work/yomi/', '/ja/work/yomi/', '/work/missing/']) {
    expect(await (await page(path, { Cookie: 'fvila_lang=ja' })).text()).toBe(origin + path);
  }
});

test('every published locale keeps its project and Markdown routes, including old Kart links', async () => {
  for (const lang of languages) {
    const base = home(lang) + 'work/';
    for (const suffix of ['', 'index.md']) {
      const legacy = await page(base + 'sunset-kart/' + suffix + '?source=old');
      expect(legacy.status).toBe(308);
      expect(legacy.headers.get('Location')).toBe(origin + base + 'sunshine-kart/' + suffix + '?source=old');
      for (const { slug } of [...projects, ...experiments]) {
        const r = await page(base + slug + '/' + suffix, { 'Accept-Language': 'en' });
        expect(r.headers.get('Content-Language')).toBe(lang);
      }
    }
  }
});

test('navigation and switching to English work without cookies', async () => {
  for (const from of ['/', '/work/fuji-torii-shrine/', '/es/', '/ja/', '/ja/work/yomi/']) {
    const headers = { 'Sec-Fetch-Site': 'same-origin', Referer: origin + from };
    expect((await page('/', headers)).status).toBe(200);
    expect(await (await page('/work/yomi/', headers)).text()).toBe(origin + '/work/yomi/');
  }
});

test('Markdown and non-HTML clients keep the requested language', async () => {
  for (const path of ['/index.md', '/work/yomi/index.md']) {
    expect(await (await page(path)).text()).toBe(origin + path);
  }
  expect(await (await page('/', {Accept:'text/markdown'})).text()).toBe(origin + '/index.md');
  expect(await (await page('/work/yomi/', { Accept: 'text/markdown' })).text()).toBe(origin + '/work/yomi/index.md');
  expect(await (await page('/work/yomi/', { Accept: '*/*' })).text()).toBe(origin + '/work/yomi/');
  expect(await (await page('/work/yomi/', { Accept: 'text/html;q=0, */*' })).text()).toBe(origin + '/work/yomi/');
  expect(await (await page('/work/yomi/', { Accept: 'text/html, text/markdown' })).text()).toBe(origin + '/work/yomi/index.md');
});
