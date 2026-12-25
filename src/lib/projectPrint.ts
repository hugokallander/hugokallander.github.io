import { experimental_AstroContainer } from 'astro/container';
import sharp from 'sharp';
// @ts-ignore Astro resolves component imports during compilation, outside standalone tsc.
import ReliefPlate from '../components/ReliefPlate.astro';
import type { ProjectMotif } from '../projects';
import { printGrain } from './printGrain';

const ink = [32,72,219];
const plates = new Map<ProjectMotif, Promise<string>>();

async function renderPlate(motif: ProjectMotif) {
  const container = await experimental_AstroContainer.create();
  const markup = await container.renderToString(ReliefPlate, { props: { motif } });
  // Keep the intended crop even for plates with geometry outside the viewBox.
  return markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="634" ');
}

// Map grey lighting to blue ink at build time. Gradients, paths and perspective
// stay vector, and even the first paint has the correct colour without JS.
export async function projectVector(motif: ProjectMotif) {
  if (!plates.has(motif)) plates.set(motif,renderPlate(motif));
  const svg = await plates.get(motif)!;
  return svg
    // Each file has its own ID scope, unlike the inline design studies.
    .replace(/-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/g, '')
    .replace(/(fill|stroke|stop-color)="(#[0-9a-f]{3,6}|black|rgb\((\d+),\d+,\d+\))"/g,
      (_, attr, value, rgb) => {
        const tone = rgb ? Number(rgb) : value === 'black' ? 0 : parseInt(value.slice(1,3),16);
        const colour = ink.map(c => Math.round(c + (255-c)*tone/255).toString(16).padStart(2,'0')).join('');
        return `${attr}="#${colour}"`;
      })
    .replace('<svg ', '<svg fill="#2048db" ')
    .replace(/(\d+\.\d{2})\d+/g, '$1');
}

export async function projectPreview(motif: ProjectMotif) {
  const svg = await projectVector(motif);
  return sharp(new TextEncoder().encode(svg)).resize(48).flatten({background:'white'}).webp({quality:42}).toBuffer();
}

// The share preview is exported as a flattened bitmap at its final size.
export async function projectPrint(motif: ProjectMotif) {
  const svg = await renderPlate(motif);
  const pixels = await sharp(new TextEncoder().encode(svg)).flatten({background:'white'}).greyscale().raw().toBuffer();
  const output = new Uint8Array(pixels.length * 3);
  const grain = printGrain();
  for (let i=0; i<pixels.length; i++) {
    const coverage = Math.min(255, Math.max(0, 255 - pixels[i] + grain()));
    for (let channel=0; channel<3; channel++) {
      output[i*3+channel] = Math.round(255 - coverage*(255-ink[channel])/255);
    }
  }
  return sharp(output,{raw:{width:1200,height:634,channels:3}});
}
