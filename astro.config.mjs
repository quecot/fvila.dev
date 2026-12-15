import { defineConfig } from 'astro/config';
import { rename, writeFile } from 'node:fs/promises';
import { home, languages } from './src/data/site.ts';
import { contentSignal, previewOrigin, productionOrigin } from './src/data/publication.ts';

const live = process.env.FVILA_LIVE === '1';
const site = live ? productionOrigin : previewOrigin;

export default defineConfig({
  site,
  outDir: live ? './dist-production' : './dist',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [{
    name: 'portfolio-headers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        // Workers serves the nearest 404.html. Astro builds localized routes as directories.
        for (const lang of languages) {
          const base = new URL('.' + home(lang), dir);
          await rename(new URL('404/index.html', base), new URL('404.html', base));
        }
        const headers = [
          '/*',
          ...(!live ? ['  X-Robots-Tag: noindex, nofollow'] : []),
          '  Content-Signal: ' + contentSignal(site),
          '  X-Content-Type-Options: nosniff',
          '  Referrer-Policy: strict-origin-when-cross-origin',
          '/_astro/*',
          '  Cache-Control: public, max-age=31536000, immutable',
          '',
        ];
        await writeFile(new URL('_headers', dir), headers.join('\n'));
      },
    },
  }],
});
