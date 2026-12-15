import { servePage } from './pages';
import { search } from './search';
import { productionOrigin } from '../src/data/publication';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Keep the existing apex-to-www redirect, including query parameters.
    if (url.hostname === 'fvila.dev') {
      return Response.redirect(productionOrigin + url.pathname + url.search, 308);
    }
    // Keep existing links to both the case study and its Markdown version.
    const kart = url.pathname.match(/^(\/(?:(?:es|ja)\/)?work\/)sunset-kart(?:\/(?:index\.(md|html))?)?$/);
    if (kart) {
      url.pathname = kart[1] + 'sunshine-kart/' + (kart[2] === 'md' ? 'index.md' : '');
      return Response.redirect(url.href, 308);
    }
    if (url.pathname === '/.well-known/search') return search(request);
    if (
      (request.method === 'GET' || request.method === 'HEAD') &&
      (url.pathname === '/en' || url.pathname === '/en/' ||
        /^\/(?:(?:es|ja)\/)?(?:work\/[a-z0-9-]+\/)?(?:index\.md)?$/.test(url.pathname))
    ) {
      return servePage(request, env.ASSETS, url);
    }

    // Static Assets returns the full MP4 even on the small range probe that Safari sends.
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 200 || !asset.headers.get('Content-Type')?.startsWith('video/mp4')) {
      return asset;
    }

    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');
    const match = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range')?.trim() ?? '');
    const validator = request.headers.get('If-Range');
    if (
      request.method !== 'GET' || !match || (!match[1] && !match[2]) ||
      (validator && validator !== headers.get('ETag') && validator !== headers.get('Last-Modified'))
    ) {
      return new Response(asset.body, { headers });
    }

    // Only the small, pre-encoded portfolio clips are served here. No remote URLs or uploads.
    const clip = await asset.blob();
    const size = clip.size;
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
    if (start > end || start >= size) {
      headers.set('Content-Range', 'bytes */' + size);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(clip.slice(start, end + 1, 'video/mp4'), { status: 206, headers });
  },
} satisfies ExportedHandler<Env>;
