import { defineConfig } from 'astro/config';
import { appendFile } from 'node:fs/promises';

const live = process.env.FVILA_LIVE === '1';

export default defineConfig({
  site: live ? 'https://snake.fvila.dev' : 'https://snake-fvila-preview.francescvilasubias.workers.dev',
  outDir: live ? './dist-production' : './dist',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  integrations: [{
    name: 'snake-preview',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (!live) await appendFile(new URL('_headers', dir), '\n/*\n  X-Robots-Tag: noindex\n');
      },
    },
  }],
});
