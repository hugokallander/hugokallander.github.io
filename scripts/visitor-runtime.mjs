import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

// Reunite Astro's small module entries and shared imports for each static
// route. A single script after the markup can fit the spread before paint.
export async function inlineRuntime(html, dir) {
  const modules = /<script type="module" src="(\/_astro\/[^"]+\.js)"><\/script>/g;
  const entry = [...html.matchAll(modules)].map(([, src]) =>
    'import ' + JSON.stringify(fileURLToPath(new URL(src.slice(1), dir))) + ';'
  ).join('\n');
  if (!entry) return html;
  const bundle = await rolldown({
    input: 'journal',
    plugins: [{
      name: 'journal-entry',
      resolveId: id => id === 'journal' ? '\0journal' : null,
      load: id => id === '\0journal' ? entry : null,
    }],
  });
  try {
    const { output } = await bundle.generate({ format: 'iife', minify: true });
    if (output.length !== 1 || output[0].type !== 'chunk') throw Error('Expected one journal script');
    const js = output[0].code.replace(/<\/script/gi, '<\\/script');
    return html.replace(modules, '').replace('</body>', () => `<script>${js}</script></body>`);
  } finally {
    await bundle.close();
  }
}
