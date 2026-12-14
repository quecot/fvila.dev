import { biography } from '../src/data/bio';
import { contentSignal } from '../src/data/publication';
import { earlier, earlierTitle } from '../src/data/earlier';
import { experiments, projects } from '../src/data/projects';
import { copy, home, languages, ui, workPath } from '../src/data/site';

const heading = copy('Search results', 'Resultados de búsqueda', '検索結果');
const empty = copy('No results found.', 'Sin resultados.', '該当するページはありません。');
const normalize = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .trim();

const pages = languages.flatMap((lang) => [
  {
    key: 'about',
    lang,
    path: home(lang) + '#about',
    name: `${ui.about[lang]} · Francesc Vila Subias`,
    category: ui.place[lang],
    content: [
      ui.intro[lang],
      ...biography[lang].map((p) => p.map((part) => (typeof part === 'string' ? part : part.label)).join('')),
    ],
  },
  ...earlier.map((project) => ({
    key: project.name,
    lang,
    path: home(lang) + '#projects',
    name: project.name,
    category: earlierTitle[lang],
    content: [project.description[lang]],
  })),
  ...[...projects, ...experiments].map((project) => ({
    key: project.slug,
    lang,
    path: workPath(lang, project.slug),
    name: project.name,
    category: `${project.category[lang]} · ${project.year}`,
    content: [
      project.intro[lang],
      project.story[lang],
      project.credits[lang],
      project.main.caption[lang],
      project.extra?.caption[lang] ?? '',
    ],
  })),
]);

export async function search(request: Request): Promise<Response> {
  const headers = new Headers({
    'Content-Type': 'text/markdown; charset=utf-8',
    'Cache-Control': 'no-store',
    'Accept-Query': 'text/plain, application/json',
    'Content-Signal': contentSignal(new URL(request.url).origin),
    'X-Robots-Tag': 'noindex, nofollow',
  });
  const reply = (text: string, status = 200) =>
    new Response(request.method === 'HEAD' ? null : text + '\n', { status, headers });
  if (!['GET', 'HEAD', 'QUERY'].includes(request.method)) {
    headers.set('Allow', 'GET, HEAD, QUERY');
    return reply('Use GET, HEAD or QUERY.', 405);
  }

  const url = new URL(request.url);
  let raw = url.searchParams.get('q') ?? '';
  if (request.method === 'QUERY') {
    const type = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if (type !== 'text/plain' && type !== 'application/json') return reply('Unsupported query format.', 415);
    if (!request.body) return reply('Empty query.', 400);
    const decoder = new TextDecoder();
    let body = '';
    let bytes = 0;
    for await (const chunk of request.body) {
      bytes += chunk.byteLength;
      if (bytes > 2048) return reply('Query too large.', 413);
      body += decoder.decode(chunk, { stream: true });
    }
    body += decoder.decode();
    try {
      raw = type === 'text/plain' ? body : JSON.parse(body)?.q;
    } catch {
      return reply('Invalid JSON.', 400);
    }
    if (typeof raw !== 'string') return reply('Provide a string in q.', 400);
  }
  const requested = url.searchParams.get('lang');
  const lang = languages.find((code) => code === requested);
  if (requested !== null && !lang) return reply('Use lang=en, lang=es or lang=ja.', 400);
  if (raw.length > 120 || !normalize(raw)) return reply('Provide q with 1 to 120 characters.', 400);
  const query = normalize(raw);
  const matches = (text: string) => {
    const value = normalize(text);
    // Keep AI and IA from matching words such as “rain” and “Subias”.
    return query === 'ai' || query === 'ia' ? value.split(/[^a-z]+/).includes(query) : value.includes(query);
  };

  const results = new Map<string, { rank: number; markdown: string }>();
  for (const page of pages) {
    if (lang && page.lang !== lang) continue;
    const excerpt = page.content.find(matches);
    const rank = matches(page.name) ? 3 : matches(page.category) ? 2 : excerpt ? 1 : 0;
    if (rank <= (results.get(page.key)?.rank ?? 0)) continue;
    const source = new URL(page.path, url.origin);
    const file = source.pathname.slice(1) + 'index.md';
    // Use the same document headings as Search for Agents. Scores reflect the
    // matched field (title, category or body), not a model's confidence.
    const markdown = [
      `## ${file} (score: ${(rank / 3).toFixed(3)})`,
      `# [${page.name}](${source.href})`,
      page.category,
      excerpt ?? page.content[0],
    ].join('\n\n');
    results.set(page.key, { rank, markdown });
  }

  const locale = lang ?? 'en';
  const items = [...results.values()].sort((a, b) => b.rank - a.rank).map((item) => item.markdown);
  return reply(`# ${heading[locale]}\n\n${items.join('\n\n---\n\n') || empty[locale]}`);
}
