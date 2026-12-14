import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://minqda.fvila.dev',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
});
