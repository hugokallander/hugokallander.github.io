import { globSync } from 'node:fs';
import { rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { defaultPhoto, options, ranges } from '../src/lib/designOptions.ts';

const target = new URL('../design-decisions.json', import.meta.url);

function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return;
  const photos = globSync('*.{jpg,png}', { cwd: new URL('../portraits.local/', import.meta.url) });
  if (input.photo !== 'drawing' && input.photo !== defaultPhoto && !photos.includes(input.photo)) return;
  const result = { photo: input.photo };
  for (const [key, [, values]] of Object.entries(options)) {
    if (typeof input[key] !== 'string' || !Object.hasOwn(values, input[key])) return;
    result[key] = input[key];
  }
  for (const { name, min, max, step } of ranges) {
    const value = Number(input[name]);
    if (
      String(value) !== input[name] ||
      !Number.isFinite(value) ||
      value < min ||
      value > max ||
      (value - min) % step !== 0
    )
      return;
    result[name] = value;
  }
  if (Object.keys(input).length === Object.keys(result).length) return result;
}

async function save(req, res) {
  const finish = (code) => {
    res.writeHead(code).end();
  };
  const host = req.headers.host ?? '';
  if (req.method !== 'POST') return finish(405);
  if (
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    req.headers.origin !== `http://${host}` ||
    req.headers['content-type'] !== 'application/json'
  )
    return finish(403);

  let decisions;
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) return finish(413);
    }
    decisions = validate(JSON.parse(body));
  } catch {
    return finish(400);
  }
  if (!decisions) return finish(400);

  // Only replace the last snapshot after the new file is fully written.
  const temp = new URL(`./.design-${randomUUID()}.tmp`, target);
  try {
    await writeFile(temp, JSON.stringify(decisions, null, 2) + '\n', { flag: 'wx' });
    await rename(temp, target);
    finish(204);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    console.error('Could not save design decisions', error);
    finish(500);
  }
}

export const designDecisions = {
  name: 'design-decisions',
  hooks: {
    'astro:server:setup'({ server }) {
      server.middlewares.use('/__design/save', save);
    },
  },
};
