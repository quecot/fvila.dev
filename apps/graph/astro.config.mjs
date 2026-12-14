import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://edgedb-graph.francescvilasubias.workers.dev',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
});
