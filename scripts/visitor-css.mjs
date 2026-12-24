import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { parse } from 'css-what';
import postcss from 'postcss';

// Only match variant switches baked into HTML. Let the browser decide all
// media queries and runtime states (expanded, selected, prepared, depth…).
const switches = new Set([
  'data-design', 'data-mosaic', 'data-archive', 'data-focus', 'data-serif',
  'data-screen', 'data-fitted', 'data-masthead', 'data-cue', 'data-ink',
  'data-filter-projects', 'data-section-name', 'data-visitor',
]);

function prune(styles, pages) {
  const classes = new Set([...pages.matchAll(/\sclass="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)));
  const attrs = [...pages.matchAll(/\s(data-[\w-]+)(?:="([^"]*)")?/g)];
  const possible = selectors => selectors.some(parts => parts.every(part => {
    const { type, name, action, value } = part;
    if (type === 'pseudo' && ['is', 'where'].includes(name)) return possible(part.data);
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
  // Drop entire rules only. Editing selector lists in place could change
  // specificity for CSS nesting. Treat & as an unrestricted parent.
  root.walkRules(rule => {
    let selectors;
    try {
      selectors = parse(rule.selector.replaceAll('&', '*'));
    } catch {
      return; // Preserve keyframe percentages and newer selector syntax.
    }
    if (!possible(selectors)) rule.remove();
  });
  const clean = container => container.each(node => {
    if (!node.nodes) return;
    clean(node);
    if (!node.nodes.length) node.remove();
  });
  clean(root);
  return root.toString();
}

export const visitorCss = {
  name: 'visitor-css',
  hooks: {
    async 'astro:build:done'({ dir }) {
      const files = ['index.html', 'projects/index.html', 'about/index.html', '404.html'];
      const pages = await Promise.all(files.map(file => readFile(new URL(file, dir), 'utf8')));
      if (!pages[0].includes('data-visitor')) return;

      // Astro inlines the same bundle across the journal. Keep any route-specific
      // styles in their original cascade order and share only the common part.
      const styles = /<style>(.*?)<\/style>/gs;
      const shared = [...pages[0].matchAll(styles)].map(m => m[1]).find(css => css.includes('html[data-visitor]'));
      if (!shared) return;
      const css = prune(shared, pages.slice(0, 3).join(''));
      const hash = createHash('sha256').update(css).digest('hex').slice(0, 12);
      const path = `_astro/journal.${hash}.css`;
      await writeFile(new URL(path, dir), css);

      await Promise.all(pages.map((html, i) => {
        const output = html.replace(styles, (block, contents) => {
          if (!contents.includes(shared)) return block;
          if (files[i] === '404.html') return `<style>${prune(contents, html)}</style>`;
          return block.replace(shared, `</style><link rel="stylesheet" href="/${path}"><style>`).replaceAll('<style></style>', '');
        });
        return writeFile(new URL(files[i], dir), output);
      }));
    },
  },
};
