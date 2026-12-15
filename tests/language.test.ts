import { expect, test } from 'bun:test';
import { preferredLanguage } from '../worker/language';
import { servePage } from '../worker/pages';

for (const [header, expected] of [
  ['ca-ES,ca;q=0.9,en;q=0.8', 'es'], ['ja-JP', 'ja'], ['es-MX', 'es'],
  ['en-US,es;q=0.9', 'en'], ['fr,de', 'en'], ['', 'en'], ['ja;q=0', 'en'],
  ['es;q=0.4,ja;q=0.8', 'ja'], ['ca,ja', 'es'], ['de,en-GB;q=0.9,ca;q=0.7', 'en'],
]) test(header || 'no preference', () => expect(preferredLanguage(header)).toBe(expected));

const origin = 'https://www.fvila.dev';
function page(path: string, headers = {}) {
  const url = new URL(path, origin);
  const request = new Request(url, { headers: { Accept:'text/html', 'Accept-Language':'ca', ...headers } });
  return servePage(request, { fetch: async (asset: Request) => new Response(asset.url) } as Fetcher, url);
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

test('explicit pages, home links from English projects and non-HTML are stable', async () => {
  for (const path of ['/ja/', '/es/', '/work/fuji-torii-shrine/', '/index.md']) {
    expect(await (await page(path)).text()).toBe(origin + path);
  }
  for (const from of ['/work/fuji-torii-shrine/', '/es/', '/ja/']) {
    expect((await page('/', {'Sec-Fetch-Site':'same-origin', Referer:origin + from})).status).toBe(200);
  }
  expect(await (await page('/', {Accept:'text/markdown'})).text()).toBe(origin + '/index.md');
});
