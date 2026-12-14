import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://emociones-tac.francescvilasubias.workers.dev',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
});
