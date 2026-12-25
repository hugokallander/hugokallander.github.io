import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { parse } from 'css-what';
import { inlineRuntime } from './visitor-runtime.mjs';
import postcss from 'postcss';

// Only match variant switches baked into HTML. Let the browser decide all
// media queries and runtime states (expanded, selected, prepared, depth…).
const switches = new Set([
  'data-design', 'data-mosaic', 'data-archive', 'data-focus', 'data-serif',
  'data-screen', 'data-fitted', 'data-masthead', 'data-cue', 'data-ink',
  'data-screened', 'data-awaiting-print', 'data-halftone', 'data-filter-projects', 'data-section-name', 'data-visitor',
]);

function prune(styles, pages) {
  const tags = new Set([...pages.matchAll(/<(\w+)/g)].map(m => m[1].toLowerCase()));
  const classes = new Set([...pages.matchAll(/\sclass="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)));
  const attrs = [...pages.matchAll(/\s(data-[\w-]+)(?:="([^"]*)")?/g)];
  const possible = selectors => selectors.some(parts => parts.every(part => {
    const { type, name, action, value } = part;
    if (type === 'tag') return tags.has(name);
    if (type === 'pseudo-element' && !tags.has('input') && !tags.has('textarea') &&
        /^(?:file-selector-button|placeholder|-webkit-(?:search|date|calendar))/.test(name)) return false;
    if (type === 'pseudo' && ['is', 'where', 'has'].includes(name)) return possible(part.data);
    if (type !== 'attribute') return true;
    if (name === 'class' && action === 'element') return classes.has(value);
    if (!switches.has(name)) return true;
    return attrs.some(([, key, actual = '']) => {
      if (key !== name) return false;
      if (action === 'equals') return actual === value;
      if (action === 'hyphen') return actual === value || actual.startsWith(value + '-');
      if (action === 'start') return actual.startsWith(value);
      return true;
    });
  }));

  const root = postcss.parse(styles);
  // The journal uses the Latin subset and the OS for Chinese lettering.
  root.walkAtRules('font-face', rule => {
    if (rule.toString().includes('noto-serif-') && !rule.toString().includes('-latin-wght-normal.')) rule.remove();
  });
  // Trim individual selectors only on leaf rules. Nested rules inherit the
  // maximum specificity of the parent selector list.
  root.walkRules(rule => {
    if (rule.selector === '.site:before' && pages.includes('data-visitor')) {
      rule.remove();
      return;
    }
    const kept = rule.selectors.filter(selector => {
      try {
        return possible(parse(selector.replaceAll('&', '*')));
      } catch {
        return true;
      }
    });
    if (!kept.length) rule.remove();
    else if (kept.length < rule.selectors.length && rule.nodes.every(node => node.type === 'decl')) {
      rule.selector = kept.join(',');
    }
  });
  // Tailwind registers utilities even on pages that don't reference them.
  if (!root.toString().includes('var(--tw-')) root.walkAtRules(rule => {
    if (rule.name === 'property' && rule.params.startsWith('--tw-') ||
        rule.name === 'layer' && rule.params === 'properties') rule.remove();
  });
  const clean = container => container.each(node => {
    if (!node.nodes) return;
    clean(node);
    if (!node.nodes.length) node.remove();
  });
  clean(root);
  const references = new Set([...(root.toString() + pages.replace(/<style>.*?<\/style>/gs, '')).matchAll(/var\((--[\w-]+)/g)].map(m => m[1]));
  root.walkDecls(decl => {
    if (decl.prop.startsWith('--') && !references.has(decl.prop)) decl.remove();
  });
  clean(root);
  return root.toString().replace(/(-webkit-text-decoration:inherit;)+/g, '$1');
}

export const visitorCss = {
  name: 'visitor-css',
  hooks: {
    async 'astro:build:done'({ dir }) {
      const files = ['index.html', 'projects/index.html', 'about/index.html', '404.html'];
      const pages = await Promise.all(files.map(file => readFile(new URL(file, dir), 'utf8')));
      if (!pages[0].includes('data-visitor')) return;

      // Astro inlines the same bundle across the journal. Keep any route-specific
      // styles in their original cascade order and specialize the shared part per page.
      const styles = /<style>(.*?)<\/style>/gs;
      const shared = [...pages[0].matchAll(styles)].map(m => m[1]).find(css => css.includes('html[data-visitor]'));
      if (!shared) throw Error('Expected the visitor stylesheet');
      const image = async path => 'data:image/webp;base64,' + (await readFile(new URL(path, dir))).toString('base64');
      const paper = await image('portrait-grain.webp');
      const ink = await image('ink-grain.webp');
      const lead = pages[0].match(/data-embedded="([\w-]+)"/)?.[1];
      if (!lead) throw Error('Missing opening project');
      const svg = await readFile(new URL(`prints/${lead}.svg`, dir), 'utf8');
      const vector = svg.replace(/[%#<>\n'"]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'));

      await Promise.all(pages.map(async (html, i) => {
        if (files[i] === '404.html') {
          return writeFile(new URL(files[i], dir), html.replace(styles, (block, css) =>
            css.includes(shared) ? `<style>${prune(css, html)}</style>` : block));
        }
        let css = prune(shared, html).replaceAll('/portrait-grain.webp', paper)
          .replaceAll('/ink-grain.webp', ink);
        if (html.includes('data-embedded=')) {
          css += `[data-embedded="${lead}"]{--plate-image:url("data:image/svg+xml,${vector}");--plate-preview:none}`;
        }
        let head = '';
        if (i === 0) {
          // Decode Noto while the browser waits for the sheet and the portrait.
          const preload = html.match(/<link rel="preload" as="font"[^>]+href="([^"]+)"[^>]*>/);
          const face = css.match(/@font-face\{[^}]*noto-serif-latin-wght-normal[^}]*\}/)?.[0];
          if (!preload || !face?.includes(preload[1])) throw Error('Expected the journal font');
          const data = (await readFile(new URL(preload[1].slice(1), dir))).toString('base64');
          html = html.replace(preload[0], '');
          css = css.replace(face, '');
          head = '<style>' + face.replace(preload[1], 'data:font/woff2;base64,' + data) +
            '</style><script>document.fonts.load("500 16px Noto Serif Variable")</script>';
        }
        const hash = createHash('sha256').update(css).digest('hex').slice(0, 12);
        const path = `_astro/journal.${hash}.css`;
        await writeFile(new URL(path, dir), css);
        const link = `<link rel="stylesheet" href="/${path}">`;
        if (head) head = `<link rel="preload" as="style" href="/${path}">` + head + link;
        const output = html.replace(styles, block => {
          if (!block.includes(shared)) return block;
          return block.replace(shared, head ? '' : `</style>${link}<style>`).replaceAll('<style></style>', '');
        }).replace(/<meta name="viewport"[^>]+>/, tag => tag + head);
        await writeFile(new URL(files[i], dir), await inlineRuntime(output, dir));
      }));
    },
  },
};
