import sharp from 'sharp';
import { printGrain } from '../lib/printGrain';

export async function GET() {
  const size = 96;
  const grain = printGrain();
  const pixels = Uint8ClampedArray.from({ length:size*size }, () => 128 + grain());
  const webp = await sharp(new Uint8Array(pixels), {
    raw: { width:size, height:size, channels:1 },
  }).greyscale().webp({quality:70,effort:6}).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
}
