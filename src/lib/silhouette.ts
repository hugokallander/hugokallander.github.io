// Distance to the nearest opaque pixel of the finished photo, in canvas pixels.
// Two chamfer passes let the contour grow around the hair and shoulders without
// a blur, or hundreds of repeated canvas shadows.
function distances(data: Uint8ClampedArray, w: number, h: number) {
  const d = new Float32Array(w * h);
  for (let k = 0; k < d.length; k++) d[k] = data[4 * k + 3] >= 128 ? 0 : Infinity;
  for (const step of [1, -1]) {
    const row = w * step;
    for (let j = 1; j < h; j++) {
      const y = step > 0 ? j : h - 1 - j;
      for (let i = 1; i < w - 1; i++) {
        const k = y * w + (step > 0 ? i : w - 1 - i);
        if (!d[k]) continue;
        d[k] = Math.min(d[k], d[k - step] + 1, d[k - row] + 1,
          Math.min(d[k - row - 1], d[k - row + 1]) + Math.SQRT2);
      }
    }
  }
  return d;
}

export function paintCutout(canvas: HTMLCanvasElement, photo: HTMLCanvasElement, scale: number,
  style: string, weight: number) {
  const pad = style === 'none' ? 0 : 14;
  const w = canvas.width = photo.width + pad * scale * 2;
  const h = canvas.height = photo.height + pad * scale * 2;
  // Extend the canvas into the margin so the bottom edge of the photograph
  // gets a full outline as well. Keep the photo in its original grid position.
  canvas.style.width = w / scale + 'px';
  canvas.style.height = h / scale + 'px';
  canvas.style.margin = -pad + 'px';
  canvas.style.maxWidth = 'none';
  canvas.style.filter = photo.style.filter;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(photo, pad * scale, pad * scale);
  if (!pad) return;

  const layer = ctx.getImageData(0, 0, w, h);
  const d = distances(layer.data, w, h);
  const shift = Math.round((3 + weight) * scale) * (w + 1);
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const inside = (radius: number, distance: number) => clamp((radius - distance) * scale + .5);
  let seed = 272;
  for (let k = 0; k < d.length; k++) {
    const distance = d[k] / scale;
    if (distance > pad) continue;
    let alpha = 0;
    let tone = 26;
    if (style === 'shadow') {
      alpha = k > shift ? inside(1, d[k - shift] / scale) : 0;
    } else if (style === 'stipple') {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      alpha = seed / 2 ** 32 < .85 * clamp(1 - distance / (4 + weight * 2)) ** 1.25 ? 1 : 0;
    } else if (style === 'gap') {
      tone = 26 + Math.round(226 * inside(4, distance));
      alpha = inside(4 + weight, distance);
    } else if (style === 'double') {
      alpha = inside(weight, distance) + inside(3 + 1.65 * weight, distance) - inside(3 + weight, distance);
    } else {
      alpha = inside(weight, distance);
    }
    const p = k * 4;
    layer.data[p] = layer.data[p + 1] = layer.data[p + 2] = tone;
    layer.data[p + 3] = 255 * alpha;
  }
  ctx.putImageData(layer, 0, 0);
  ctx.drawImage(photo, pad * scale, pad * scale);
}
