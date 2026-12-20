import texture from '../assets/ink-grain.png?url';

// Assign a stable threshold to each fleck. Keep adjacent high-alpha pixels
// together so thinning the print removes whole specks instead of shrinking them.
function thresholds(image: ImageData) {
  const { data, width, height } = image;
  const ranks = new Uint8Array(width * height);
  let seed = 419;
  for (let i = 0; i < ranks.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    ranks[i] = 1 + Math.floor((seed / 2 ** 32) * 100);
    if (data[i * 4 + 3] < 25) continue;
    if (i >= width && data[(i - width) * 4 + 3] >= 25) ranks[i] = ranks[i - width];
    else if (i % width && data[i * 4 - 1] >= 25) ranks[i] = ranks[i - 1];
  }
  return ranks;
}

async function prepareTexture() {
  const image = new Image();
  image.src = texture;
  await image.decode();
  const canvas = document.createElement('canvas');
  const w = (canvas.width = image.naturalWidth);
  const h = (canvas.height = image.naturalHeight);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0);
  const original = ctx.getImageData(0, 0, w, h);
  const ranks = thresholds(original);
  const layer = ctx.createImageData(w, h);
  const sourcePixels = new Uint32Array(original.data.buffer);
  const pixels = new Uint32Array(layer.data.buffer);
  return (density: number) => {
    // Above 100%, add a second, reflected pass at the same grain size.
    layer.data.set(original.data);
    for (let i = 0; i < ranks.length; i++) {
      if (density < 100) {
        if (ranks[i] > density) layer.data[4 * i + 3] = 0;
      } else if (ranks[i] <= density - 100) {
        // Keep the stronger fleck where the layers overlap, preserving opacity.
        const dest = ranks.length - 1 - i;
        if (original.data[4 * i + 3] > layer.data[4 * dest + 3]) pixels[dest] = sourcePixels[i];
      }
    }
    ctx.putImageData(layer, 0, 0);
    return canvas.toDataURL();
  };
}

let render: ReturnType<typeof prepareTexture> | undefined;
let current = 100;
let frame = 0;

export function setGrainDensity(density: number) {
  if (density === current) return;
  current = density;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(async () => {
    const draw = await (render ??= prepareTexture());
    if (density !== current) return;
    const url = density === 100 ? texture : draw(density);
    document.body.style.setProperty('--grain', `url("${url}")`);
    for (const tile of document.querySelectorAll('.ink-grain image')) {
      tile.setAttribute('href', url);
    }
  });
}
