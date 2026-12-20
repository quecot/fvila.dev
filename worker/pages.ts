import { experiments, projects } from '../src/data/projects';
import { home, languages, workPath, type Language } from '../src/data/site';
import { languageRedirect } from './language';

const languageVary = 'Accept-Language, Cookie, Sec-Fetch-Site, Referer';

// Build the index once per Worker instance from the same routes as Astro.
// Unknown paths fall through to static assets without a language redirect.
type PageRoute = { path: string; lang: Language; direct: boolean };
const pages = new Map<string, Language>();
for (const lang of languages) {
  pages.set(home(lang), lang);
  for (const { slug } of [...projects, ...experiments]) pages.set(workPath(lang, slug), lang);
}

export function pageRoute(pathname: string): PageRoute | undefined {
  const direct = pathname.endsWith('/index.md');
  const path = direct ? pathname.slice(0, -'index.md'.length) : pathname;
  const lang = pathname === '/en' || pathname === '/en/' ? 'en' : pages.get(path);
  if (lang) return { path, lang, direct };
}

// Wildcards get the default HTML without language negotiation.
function requestedFormat(accept: string) {
  const weights = new Map<string, number>();
  for (const range of accept.toLowerCase().split(',')) {
    const [raw, ...options] = range.split(';');
    const type = raw.trim();
    const q = options.find(option => /^\s*q\s*=/.test(option));
    const value = q ? Number(q.split('=')[1]) : 1;
    if (value >= 0 && value <= 1) weights.set(type, Math.max(weights.get(type) ?? 0, value));
  }
  const md = weights.get('text/markdown') ?? 0;
  const html = weights.get('text/html') ?? weights.get('text/*') ?? weights.get('*/*') ?? 0;
  if (md > 0 && md >= html) return 'markdown';
  if (weights.get('text/html')) return 'html';
}

export async function servePage(request: Request, assets: Fetcher, url: URL, { path, lang, direct }: PageRoute) {
  const format = direct ? 'markdown' : requestedFormat(request.headers.get('Accept') ?? '');
  const md = format === 'markdown';
  const redirect = format === 'html' && lang === 'en' ? languageRedirect(request, url) : undefined;
  if (redirect) {
    const destination = new URL(url);
    destination.pathname = redirect;
    const headers = new Headers({
      Location: destination.href,
      'Cache-Control': 'private, no-store',
      Vary: 'Accept, ' + languageVary,
    });
    if (redirect === '/') headers.set('Set-Cookie', 'fvila_lang=en; Path=/; Secure; SameSite=Lax');
    return new Response(null, { status: 302, headers });
  }
  const target = md && !direct ? new Request(new URL(path + 'index.md', url), request) : request;
  const asset = await assets.fetch(target);
  if (asset.status !== 200 && asset.status !== 304) return asset;
  const response = new Response(asset.body, asset);
  const { headers } = response;
  if (!direct) headers.append('Vary', 'Accept');
  if (!direct && lang === 'en') {
    headers.append('Vary', languageVary);
    headers.set('Cache-Control', 'private, no-cache');
  }
  if (md) headers.set('Content-Type', 'text/markdown; charset=utf-8');
  headers.set('Content-Language', lang);
  headers.set('Link', [
    '<' + path + '>; rel="canonical"',
    '<' + path + 'index.md>; rel="alternate"; type="text/markdown"',
    '</sitemap.xml>; rel="sitemap"; type="application/xml"',
    '</llms.txt>; rel="describedby"; type="text/plain"',
    '</.well-known/search>; rel="search"; type="text/markdown"',
  ].join(', '));
  return response;
}
