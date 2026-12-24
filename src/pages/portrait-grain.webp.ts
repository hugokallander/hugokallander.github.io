import sharp from 'sharp';
import { printGrain } from '../lib/printGrain';

export async function GET() {
  const size = 150;
  const grain = printGrain();
  const pixels = Uint8ClampedArray.from({ length:size*size }, () => 128 + grain());
  const webp = await sharp(new Uint8Array(pixels), {
    raw: { width:size, height:size, channels:1 },
  }).greyscale().webp({quality:85}).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
}
