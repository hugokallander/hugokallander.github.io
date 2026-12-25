import sharp from 'sharp';

// White is the neutral value for the visitor portrait's multiply blend.
// The paper colour and grain remain CSS layers. Keep the original alpha in the lab.
export const portraits = await Promise.all([96,160,240,300,384].map(async width => {
  const bytes = await sharp('src/assets/portrait-studies/coast.png')
    .resize(width).flatten({ background: 'white' }).greyscale()
    .webp({ quality: 78, effort: 6 }).toBuffer();
  const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
  const hash = Array.from(new Uint8Array(digest, 0, 6), n => n.toString(16).padStart(2, '0')).join('');
  return { width, hash, bytes, path: `/portraits/${hash}.webp` };
}));
export const src = portraits.find(image => image.width === 300)!.path;
export const srcset = portraits.map(image => `${image.path} ${image.width}w`).join(', ');
