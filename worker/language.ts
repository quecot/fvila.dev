import type { Language } from '../src/data/site';

export function preferredLanguage(header: string): Language {
  let best: Language = 'en';
  let weight = 0;
  for (const entry of header.toLowerCase().split(',')) {
    const [range, ...params] = entry.split(';');
    const lang = range.trim().split('-')[0];
    if (lang !== 'ca' && lang !== 'es' && lang !== 'ja' && lang !== 'en') continue;
    const q = params.find(param => /^\s*q\s*=/.test(param));
    const score = q ? Number(q.split('=')[1]) : 1;
    if (score > weight && score <= 1) {
      best = lang === 'ca' ? 'es' : lang;
      weight = score;
    }
  }
  return best;
}

export function homeLanguage(request: Request, url: URL) {
  if (request.method !== 'GET' || !request.headers.get('Accept')?.includes('text/html')) return;
  if (url.pathname === '/en' || url.pathname === '/en/') return 'en';
  if (url.pathname !== '/') return;
  const choice = request.headers.get('Cookie')?.match(/(?:^|;\s*)fvila_lang=(en|es|ja)(?:;|$)/)?.[1];
  // Internal links already carry a language. A link to / means English, even
  // when cookies are disabled or a translated project was opened directly.
  const referrer = request.headers.get('Referer');
  if (request.headers.get('Sec-Fetch-Site') === 'same-origin' && referrer?.startsWith(url.origin + '/') &&
      /^\/(?:work|es|ja)\//.test(new URL(referrer).pathname)) return 'en';
  if (choice === 'en' || choice === 'es' || choice === 'ja') return choice;
  return preferredLanguage(request.headers.get('Accept-Language') ?? '');
}
