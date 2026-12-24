import sharp from 'sharp';
import { printGrain } from '../lib/printGrain';

// One transparent impression shared by all eleven vector plates. Some grains
// add ink and others lift it. A small palette keeps the noise compressible.
export async function GET() {
  const size = 96;
  const grain = printGrain();
  const pixels = new Uint8Array(size*size*4);
  for (let i=0; i<pixels.length; i+=4) {
    const sample = grain()/255;
    const strength = Math.abs(sample);
    // Quantize more finely near transparent, where most of the samples lie.
    const level = Math.round(10*Math.sqrt(strength*(1.5-.5*strength*strength)));
    pixels.set(sample > 0 ? [32,72,219] : [255,255,255], i);
    pixels[i+3] = Math.round(2.2*level*level);
  }
  const bytes = await sharp(pixels,{raw:{width:size,height:size,channels:4}})
    .webp({lossless:true,effort:6}).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
}
