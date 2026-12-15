import { homeLanguage } from './language';

// Prefer HTML for ordinary browser requests, including wildcards. Serve Markdown
// only when requested explicitly and with at least the priority of HTML.
function wantsMarkdown(accept: string) {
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
  return md > 0 && md >= html;
}

export async function servePage(request: Request, assets: Fetcher, url: URL) {
  const direct = url.pathname.endsWith('/index.md');
  const path = direct ? url.pathname.slice(0, -'index.md'.length) : url.pathname;
  const md = direct || wantsMarkdown(request.headers.get('Accept') ?? '');
  const language = md ? undefined : homeLanguage(request, url);
  if (language && (language !== 'en' || path !== '/')) {
    const destination = new URL(url);
    destination.pathname = language === 'en' ? '/' : '/' + language + '/';
    const headers = new Headers({
      Location: destination.href,
      'Cache-Control': 'private, no-store',
      Vary: 'Accept, Accept-Language, Cookie',
    });
    if (language === 'en') headers.set('Set-Cookie', 'fvila_lang=en; Path=/; Secure; SameSite=Lax');
    return new Response(null, { status: 302, headers });
  }
  const target = md && !direct ? new Request(new URL(path + 'index.md', url), request) : request;
  const asset = await assets.fetch(target);
  if (asset.status !== 200 && asset.status !== 304) return asset;
  const response = new Response(asset.body, asset);
  const { headers } = response;
  if (!direct) headers.append('Vary', 'Accept');
  if (!direct && path === '/') {
    headers.append('Vary', 'Accept-Language, Cookie');
    headers.set('Cache-Control', 'private, no-cache');
  }
  if (md) headers.set('Content-Type', 'text/markdown; charset=utf-8');
  headers.set('Content-Language', path.split('/')[1].match(/^(es|ja)$/)?.[0] ?? 'en');
  headers.set('Link', [
    '<' + path + '>; rel="canonical"',
    '<' + path + 'index.md>; rel="alternate"; type="text/markdown"',
    '</sitemap.xml>; rel="sitemap"; type="application/xml"',
    '</llms.txt>; rel="describedby"; type="text/plain"',
    '</.well-known/search>; rel="search"; type="text/markdown"',
  ].join(', '));
  return response;
}
