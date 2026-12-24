import { experimental_AstroContainer } from 'astro/container';
import sharp from 'sharp';
// @ts-ignore Astro resolves component imports during compilation, outside standalone tsc.
import ReliefPlate from '../../components/ReliefPlate.astro';
import { projects, type ProjectMotif } from '../../projects';

export function getStaticPaths() {
  return projects.map(({ motif }) => ({ params: { motif } }));
}

export async function GET({ params }: { params: { motif: ProjectMotif } }) {
  const container = await experimental_AstroContainer.create();
  const markup = await container.renderToString(ReliefPlate, { props: params });
  const svg = markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="634" ');
  const pixels = await sharp(new TextEncoder().encode(svg)).flatten({background:'white'}).greyscale().raw().toBuffer();
  const ink = [32,72,219];
  const output = new Uint8Array(pixels.length * 3);
  // Match the single-ink grain in the interactive print studies.
  let seed = 907;
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i=0; i<pixels.length; i++) {
    const coverage = Math.min(255, Math.max(0, 255 - pixels[i] + (random()+random()-1)*92));
    for (let channel=0; channel<3; channel++) {
      output[i*3+channel] = Math.round(255 - coverage*(255-ink[channel])/255);
    }
  }
  const bytes = await sharp(output,{raw:{width:1200,height:634,channels:3}}).webp({quality:68}).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
}
