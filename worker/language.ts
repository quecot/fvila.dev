import { home, languages, type Language } from '../src/data/site';

function supported(code: string | undefined) {
  return languages.find(language => language === code);
}

export function preferredLanguage(header: string): Language {
  let best: Language = 'en';
  let weight = 0;
  for (const entry of header.toLowerCase().split(',')) {
    const [range, ...params] = entry.split(';');
    const code = range.trim().split('-')[0];
    const lang = supported(code) ?? (code === 'ca' ? 'es' : undefined);
    if (!lang) continue;
    const q = params.find(param => /^\s*q\s*=/.test(param));
    const score = q ? Number(q.split('=')[1]) : 1;
    if (score > weight && score <= 1) {
      best = lang;
      weight = score;
    }
  }
  return best;
}

export function languageRedirect(request: Request, url: URL) {
  if (request.method !== 'GET') return;
  if (url.pathname === '/en' || url.pathname === '/en/') return '/';

  // Internal links already encode the chosen language, including English
  // without a prefix. Respect them even when cookies are disabled.
  const referrer = request.headers.get('Referer');
  if (request.headers.get('Sec-Fetch-Site') === 'same-origin' && referrer?.startsWith(url.origin + '/')) return;

  const choice = request.headers.get('Cookie')?.match(/(?:^|;\s*)fvila_lang=([^;]*)/)?.[1];
  const language = supported(choice) ?? preferredLanguage(request.headers.get('Accept-Language') ?? '');
  if (language !== 'en') return home(language) + url.pathname.slice(1);
}
