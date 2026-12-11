import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hugodk.com',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  server: { port: 8080 },
});
