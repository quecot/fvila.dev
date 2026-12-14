import type { APIRoute } from 'astro';
import { contentSignal } from '../data/publication';

export const GET: APIRoute = ({ site, url }) => {
  // Keep the preview out of indexes. Crawlers need access to read the noindex tag.
  const rules = [
    'User-agent: *',
    'Content-Signal: ' + contentSignal(site?.origin),
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'User-agent: Claude-User',
    'User-agent: Perplexity-User',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'User-agent: ClaudeBot',
    'User-agent: CCBot',
    'Disallow: /',
    '',
    'Sitemap: ' + new URL('/sitemap.xml', site ?? url).href,
    '',
  ];
  return new Response(rules.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
