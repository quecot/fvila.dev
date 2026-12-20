import { biography, experimentIntro } from './bio';
import { earlier, earlierLink, earlierTitle } from './earlier';
import { experiments, projects, seriesLabel, youtubeLinks, type Project } from './projects';
import { cv, home, languageNames, languages, mail, social, ui, workPath, type Language } from './site';

const collections = [
  { title: ui.collection, items: projects },
  { title: ui.experiments, items: experiments },
];

export const pagePath = (lang: Language, project?: Project) =>
  project ? workPath(lang, project.slug) : home(lang);

const link = (label: string, href: string) => `[${label}](${href})`;
const email = link(mail, 'mailto:' + mail);

function documentLink(site: URL, lang: Language, project?: Project) {
  return new URL(pagePath(lang, project) + 'index.md', site).href;
}

function contact(lang: Language) {
  return [email, link(ui.cv[lang], cv), ...social.map(([name, href]) => link(name, href))].join(' · ');
}

function listings(site: URL, lang: Language, compact: boolean) {
  return collections.flatMap(({ title, items }) => [
    '## ' + (compact ? languageNames[lang] + ' · ' : '') + title[lang],
    ...(!compact && items === experiments ? [
      experimentIntro[lang].map(part => typeof part === 'string' ? part : link(part.label, part.href)).join(''),
    ] : []),
    items.map(item => {
      const heading = link(item.name, documentLink(site, lang, item));
      const summary = `- ${heading} · ${item.category[lang]} · ${item.year}`;
      return compact ? summary : summary + '\n  ' + item.intro[lang];
    }).join('\n'),
  ]);
}

export function llmsIndex(site: URL) {
  return [
    '# Francesc Vila Subias',
    '> ' + ui.intro.en,
    contact('en'),
    '## Portfolio',
    languages.map(lang => '- ' + link(languageNames[lang], documentLink(site, lang))).join('\n'),
    '## Search',
    'Search by keyword with GET `' + new URL('/.well-known/search', site).href + '?q={query}`. ' +
      'Use `lang=en`, `lang=es` or `lang=ja` to select a language. Results are in Markdown.',
    ...languages.flatMap(lang => listings(site, lang, true)),
  ].join('\n\n') + '\n';
}

function portfolio(site: URL, lang: Language) {
  const paragraphs = biography[lang].map(paragraph =>
    paragraph.map(part => {
      if (typeof part === 'string') return part;
      const href = part.href.startsWith('/') ? part.href + 'index.md' : part.href;
      return link(part.label, new URL(href, site).href);
    }).join(''),
  );
  return [
    '> ' + ui.intro[lang], '## ' + ui.about[lang], ...paragraphs, ...listings(site, lang, false),
    '## ' + earlierTitle[lang],
    earlier.map(p => '- **' + link(p.name, earlierLink(p.href, site)) + '**  \n  ' + p.description[lang]).join('\n'),
  ];
}

function caseStudy(site: URL, lang: Language, project: Project) {
  const group = experiments.some(item => item.slug === project.slug) ? ui.experiments : ui.collection;
  const links = project.actions.map(({ label, href }) => {
    const url = href === 'https://vilasubias.studio/' ? href + lang + '/' : href;
    return link(label[lang], new URL(url, site).href);
  });
  const episodes = youtubeLinks(project).map(({ label, href }) => link(label[lang], href));
  if (episodes.length) {
    const prefix = episodes.length > 1 ? seriesLabel[lang] + (lang === 'ja' ? '' : ' ') : '';
    links.push(prefix + episodes.join(' · '));
  }
  const figure = ({ src, caption, video, duration, mobile }: Project['main']) => {
    const image = link(caption[lang], new URL('/work/' + src + '.webp', site).href);
    if (mobile) return image + ' ' + link(mobile.alt[lang], new URL('/work/' + mobile.src + '.webp', site).href);
    if (!video) return image;
    const label = [ui.play[lang], duration].filter(Boolean).join(' · ');
    return image + ' ' + link(label, new URL('/clips/' + video + '.mp4', site).href);
  };
  return [
    [link(group[lang], documentLink(site, lang)), project.category[lang], project.year].join(' · '),
    project.intro[lang],
    links.join(' · '),
    figure(project.main),
    project.story[lang],
    ...(project.spreads?.flatMap(({ figures, after }) => [...figures.map(figure), after[lang]]) ?? []),
    project.extra && figure(project.extra),
    '## ' + ui.credits[lang],
    project.credits[lang],
  ];
}

export function markdownPage(site: URL, lang: Language, project?: Project) {
  const translations = languages.map(code => link(languageNames[code], documentLink(site, code, project)));
  return [
    [
      '---',
      'agent:',
      '  instructions: "Search the portfolio by keyword in English, Spanish or Japanese."',
      '  endpoint: "' + new URL('/.well-known/search', site).href + '?q={query}"',
      '  method: "GET"',
      '  documentation: "' + new URL('/llms.txt#search', site).href + '"',
      '---',
    ].join('\n'),
    '# ' + (project ? project.name + ' · Francesc Vila Subias' : ui.title[lang]),
    [link('HTML', new URL(pagePath(lang, project), site).href), ...translations].join(' · '),
    ...(project ? caseStudy(site, lang, project) : portfolio(site, lang)),
    '## ' + ui.contact[lang],
    contact(lang),
  ].filter(Boolean).join('\n\n') + '\n';
}
