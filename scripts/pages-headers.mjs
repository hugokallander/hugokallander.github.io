import { readdir, readFile, writeFile } from 'node:fs/promises';

// Run after font subsetting and CSS extraction so the hints always reference
// the exact files the browser will request from this deployment.
export const pagesHeaders = {
  name: 'pages-headers',
  hooks: {
    async 'astro:build:done'({ dir }) {
      if (process.env.NODE_ENV !== 'production') return;
      const assets = (await readdir(new URL('_astro/', dir)))
        .filter(file => /\.(?:[\w-]{8}|[a-f0-9]{12})(?:_[\w-]+)?\.(?:css|js|woff2|webp|png|svg|avif|jpe?g)$/.test(file))
        .map(file => '/_astro/' + file);
      for (const file of await readdir(new URL('portraits/', dir))) {
        if (/^[a-f0-9]{12}\.webp$/.test(file)) assets.push('/portraits/' + file);
      }
      const rules = ['https://hugodk-bhi.pages.dev/*\n  X-Robots-Tag: noindex'];

      for (const route of ['/', '/projects/', '/about/']) {
        const html = await readFile(new URL(route.slice(1) + 'index.html', dir), 'utf8');
        const css = html.match(/<link rel="stylesheet" href="(\/_astro\/journal\.[^"]+)"/)?.[1];
        const font = html.match(/<link rel="preload" as="font"[^>]+href="([^"]+)"/)?.[1];
        if (!assets.includes(css) || (route !== '/' && !assets.includes(font))) throw Error('Missing preload asset on ' + route);
        const hints = [
          '<' + css + '>; rel=preload; as=style',
        ];
        if (font) hints.push('<' + font + '>; rel=preload; as=font; type="font/woff2"; crossorigin');
        rules.push(route + '\n  Link: ' + hints.join(', '));
      }

      // Leave HTML, unversioned artwork, the resume and icons on Pages' defaults.
      for (const path of assets) rules.push(path + '\n  Cache-Control: public, max-age=31536000, immutable');
      if (rules.length > 100) throw Error('Exceeded the Cloudflare Pages _headers rule limit');
      await writeFile(new URL('_headers', dir), rules.join('\n\n') + '\n');
    },
  },
};
