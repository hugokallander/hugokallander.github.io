import { experimental_AstroContainer } from 'astro/container';
import sharp from 'sharp';
// @ts-ignore Astro resolves component imports during compilation, outside standalone tsc.
import ReliefPlate from '../components/ReliefPlate.astro';
import type { ProjectMotif } from '../projects';
import { printGrain } from './printGrain';

// The standalone print and its small inline preview use the same crop and
// grain. Render each illustration once per static build.
const plates = new Map<ProjectMotif, Promise<Uint8Array>>();

async function renderPlate(motif: ProjectMotif) {
  const container = await experimental_AstroContainer.create();
  const markup = await container.renderToString(ReliefPlate, { props: { motif } });
  const svg = markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="634" ');
  const pixels = await sharp(new TextEncoder().encode(svg)).flatten({background:'white'}).greyscale().raw().toBuffer();
  const ink = [32,72,219];
  const output = new Uint8Array(pixels.length * 3);
  const grain = printGrain();
  for (let i=0; i<pixels.length; i++) {
    const coverage = Math.min(255, Math.max(0, 255 - pixels[i] + grain()));
    for (let channel=0; channel<3; channel++) {
      output[i*3+channel] = Math.round(255 - coverage*(255-ink[channel])/255);
    }
  }
  return output;
}

export async function projectPrint(motif: ProjectMotif) {
  if (!plates.has(motif)) plates.set(motif,renderPlate(motif));
  const pixels = await plates.get(motif)!;
  return sharp(pixels,{raw:{width:1200,height:634,channels:3}});
}
