import type { APIRoute } from 'astro';
import { markdownPage, pagePath } from '../../data/markdown';
import { experiments, projects, type Project } from '../../data/projects';
import { languages, type Language } from '../../data/site';

export function getStaticPaths() {
  return languages.flatMap(lang =>
    [undefined, ...projects, ...experiments].map(project => ({
      params: { page: pagePath(lang, project).slice(1, -1) || undefined },
      props: { lang, project },
    })),
  );
}

export const GET: APIRoute<{ lang: Language; project?: Project }> = ({ site, url, props }) =>
  new Response(markdownPage(site ?? url, props.lang, props.project), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Language': props.lang,
    },
  });
