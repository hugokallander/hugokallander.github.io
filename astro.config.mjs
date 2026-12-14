import { defineConfig } from 'astro/config';
import { designDecisions } from './scripts/design-decisions.mjs';

export default defineConfig({
  site: 'https://hugodk.com',
  output: 'static',
  integrations: [designDecisions],
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  server: { port: 8080 },
});
