import type { APIRoute } from 'astro';
import { projects, experiments } from '../data/projects';
import { home, languages, workPath, type Language } from '../data/site';

// The homepage has its own editorial date, independent of deployments.
const homeLastmod = '2026-12-15';

export const GET: APIRoute = ({ site, url }) => {
  const entries = [undefined, ...projects, ...experiments].flatMap(project => {
    const at = (lang: Language) =>
      new URL(project ? workPath(lang, project.slug) : home(lang), site ?? url).href;
    const alternates = [...languages, 'x-default' as const].map(code =>
      `    <xhtml:link rel="alternate" hreflang="${code}" href="${at(code === 'x-default' ? 'en' : code)}" />`,
    );
    return languages.map(lang => [
      '  <url>',
      `    <loc>${at(lang)}</loc>`,
      `    <lastmod>${project?.lastmod ?? homeLastmod}</lastmod>`,
      ...alternates,
      '  </url>',
    ].join('\n'));
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ];
  return new Response(xml.join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
