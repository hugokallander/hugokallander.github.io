import sharp from 'sharp';
import { chromium } from 'playwright-core';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { iconSvg, identity, covers, marks } from '../src/lib/identity.ts';

const rgba = png => sharp(png).ensureAlpha().raw().toBuffer();
async function optimizePng(png) {
  const packed = await sharp(png).png({ palette:true, dither:0, effort:10, compressionLevel:9 }).toBuffer();
  const [a,b] = await Promise.all([rgba(png),rgba(packed)]);
  // Ignore RGB values of transparent samples. Keep all other pixels exact.
  if (a.every((v,i) => v === b[i] || (a[i|3] === 0 && b[i|3] === 0))) return packed;
  return sharp(png).png({ compressionLevel:9 }).toBuffer();
}

// PNG-backed ICO directory. Keep a native 16px image even on high DPI systems.
function favicon(images) {
  const header = Buffer.alloc(6 + images.size * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.size, 4);
  let entry = 6;
  let offset = header.length;
  for (const [size, data] of images) {
    header[entry] = header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
    entry += 16;
  }
  return Buffer.concat([header, ...images.values()]);
}

const origin = process.env.ASTRO_ORIGIN || 'http://127.0.0.1:8080';
const samples = process.env.IDENTITY_SAMPLES;
const browser = await chromium.launch({ channel: 'chrome' });
const files = new Map();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const result = await page.goto(new URL('/preview/identity/', origin).href);
  if (!result.ok()) throw new Error('Start the Astro development server before exporting.');
  await page.waitForLoadState('networkidle');
  await page.addStyleTag({ content: 'main,astro-dev-toolbar{display:none!important}' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode()));
  });
  const render = async key => {
    console.log('Rendering',key);
    await page.evaluate(key => {
      const card = document.querySelector(`[data-artwork="${key}"]`).cloneNode(true);
      card.style.width = '1200px';
      card.style.position = 'fixed';
      card.style.inset = '0';
      document.querySelector('#render')?.remove();
      card.id = 'render';
      document.body.append(card);
    }, key);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('#render img')].map(img => img.decode()));
    });
    return page.locator('#render').screenshot({ animations:'disabled' });
  };
  for (const [section, filename] of [['home','preview.png'], ['about','share-about.png'], ['projects','share-projects.png']]) {
    files.set(filename, await render(identity[section]));
  }
  if (samples) {
    await mkdir(samples, { recursive:true });
    for (const key of Object.keys(covers)) await writeFile(resolve(samples, key + '.png'), await render(key));
    for (const key of Object.keys(marks)) await writeFile(resolve(samples, key + '.svg'), iconSvg(key));
  }

  const png = async (size, touch = false) => {
    const data = await page.evaluate(async ({size,svg}) => {
      const image = new Image();
      image.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d').drawImage(image, 0, 0, size, size);
      return canvas.toDataURL().split(',')[1];
    }, {size, svg:iconSvg(identity.mark, touch)});
    return optimizePng(Buffer.from(data, 'base64'));
  };
  files.set('favicon.svg', iconSvg(identity.mark));
  const images = new Map();
  for (const size of [16,32,48]) images.set(size, await png(size));
  files.set('favicon.ico', favicon(images));
  for (const size of [16,32]) files.set(`favicon-${size}x${size}.png`, images.get(size));
  files.set('apple-touch-icon.png', await png(180,true));
  for (const size of [192,512]) files.set(`android-chrome-${size}x${size}.png`, await png(size,true));
} finally {
  await browser.close();
}
for (const [name,data] of files) {
  await writeFile(new URL('../public/' + name, import.meta.url), data);
  console.log(name, data.length);
}
