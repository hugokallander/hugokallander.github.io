import { createHash } from 'node:crypto';
import { globSync } from 'node:fs';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { decodeHTML } from 'entities';
import { parse, TEXT_NODE, walkSync } from 'ultrahtml';
import subsetFont from 'subset-font';

// The same two Latin files are preloaded and referenced in the inline CSS.
// Collect all pages (including collapsed rows) before creating one shared pair.
export const fontSubsets = {
  name: 'journal-font-subsets',
  hooks: {
    async 'astro:build:done'({ dir, logger }) {
      if (process.env.NODE_ENV !== 'production') return;
      const pages = new Map();
      const chars = new Set(' 0123456789');
      for (const file of globSync('**/*.html', { cwd: dir })) {
        const url = new URL(file, dir);
        const html = await readFile(url, 'utf8');
        pages.set(url, html);
        walkSync(parse(html), (node, parent) => {
          if (node.type !== TEXT_NODE || ['style', 'script'].includes(parent?.name)) return;
          for (const char of decodeHTML(node.value)) chars.add(char);
        });
      }

      // Keep other Fontsource unicode ranges intact. Chinese uses system fonts.
      for (const file of globSync('_astro/{geist,noto-serif}-latin-wght-normal.*.woff2', { cwd: dir })) {
        const source = await readFile(new URL(file, dir));
        const font = await subsetFont(source, [...chars].sort().join(''), {
          targetFormat: 'woff2',
          preserveNameIds: [0, 13, 14], // Copyright, license and license URL.
          // Preserve all weights from regular to black, including intermediate weights.
          variationAxes: { wght: { min: 400, max: 900 } },
        });
        if (font.length >= source.length) continue;
        const hash = createHash('sha256').update(font).digest('hex').slice(0, 12);
        const output = file.replace(/\.[^.]+\.woff2$/, '.' + hash + '.woff2');
        await writeFile(new URL(output, dir), font);
        for (const [url, html] of pages) pages.set(url, html.replaceAll(file, output));
        await unlink(new URL(file, dir));
        logger.info(`${output} ${source.length} → ${font.length} bytes`);
      }
      for (const [url, html] of pages) await writeFile(url, html);
    },
  },
};
