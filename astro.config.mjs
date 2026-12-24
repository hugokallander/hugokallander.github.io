import { defineConfig } from 'astro/config';
import { designDecisions } from './scripts/design-decisions.mjs';
import { fontSubsets } from './scripts/font-subsets.mjs';
import { visitorCss } from './scripts/visitor-css.mjs';
import { pagesHeaders } from './scripts/pages-headers.mjs';

export default defineConfig({
  site: 'https://hugodk.com',
  output: 'static',
  // Subset the fonts before hashing the stylesheet that references them.
  integrations: [designDecisions, fontSubsets, visitorCss, pagesHeaders],
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  server: { port: 8080 },
});
