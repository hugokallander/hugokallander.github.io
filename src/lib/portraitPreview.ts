import { defaultPhoto } from './designOptions';
import portraitUrl from '../assets/portrait.png?url';
import { paintCutout } from './silhouette';
import { finishPortrait } from './portraitEdges';

// Dev-only preview. Draw at 3× so fractional dot sizes survive at About-page size.
const width = 166, height = 188, scale = 3;
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function render(canvas: HTMLCanvasElement, image: HTMLImageElement, settings: Record<string, string>) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const style = settings.dotStyle;
  const step = +settings.dotSize;
  const gray = settings.grayscale === 'on';
  const grain = settings.photoGrain === 'on' ? +settings.grainStrength : 0;
  let seed = 391;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);

  // The 385 × 495 gallery crops include paper margins. The source crops do not.
  const inset = image.naturalWidth === 385 && image.naturalHeight === 495 ? .90 : 1;
  const w = Math.min(image.naturalWidth * inset, image.naturalHeight * width / height);
  const h = w * height / width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  const drawSource = () => ctx.drawImage(image,
    (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, 0, 0, width, height);
  ctx.clearRect(0, 0, width, height);
  drawSource();
  if (style !== 'none') {
    // Downsample before screening so a dot represents the whole cell.
    const sample = document.createElement('canvas');
    const cols = sample.width = Math.ceil(width / step);
    const rows = sample.height = Math.ceil(height / step);
    const sampler = sample.getContext('2d')!;
    sampler.imageSmoothingQuality = 'high';
    sampler.drawImage(canvas, 0, 0, cols, rows);
    const pixels = sampler.getImageData(0, 0, cols, rows).data;
    ctx.fillStyle = '#fcfcfc';
    ctx.fillRect(0, 0, width, height);
    const errors = new Float32Array(cols * (rows + 1));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (!pixels[k * 4 + 3]) continue;
      const r = pixels[k * 4], g = pixels[k * 4 + 1], b = pixels[k * 4 + 2];
      const light = (.2126 * r + .7152 * g + .0722 * b) / 255;
      const ink = Math.min(1, Math.max(0, (1 - light) * 1.28 - .12));
      let x = (i + .5) * width / cols, y = (j + .5) * height / rows;
      let radius = step * Math.sqrt(ink / Math.PI);
      if (style === 'matrix') {
        radius = step * .49;
      } else if (style === 'halftone') {
        x += (j % 2 - .5) * step / 2;
        radius *= 1 + .14 * ink;
      } else if (style === 'stipple') {
        x += (random() - .5) * step * .95;
        y += (random() - .5) * step * .95;
        radius *= .76 + random() * .85;
      } else if (style === 'square') {
        radius = step * Math.sqrt(ink) / 2;
      } else if (style === 'bayer') {
        if (ink < (bayer[(j % 4) * 4 + i % 4] + .5) / 16) continue;
        radius = step / 2;
      } else if (style === 'diffuse') {
        const value = ink + errors[k];
        const mark = value >= .5;
        const error = (value - Number(mark)) / 16;
        if (i + 1 < cols) errors[k + 1] += 7 * error;
        if (i > 0) errors[k + cols - 1] += 3 * error;
        errors[k + cols] += 5 * error;
        if (i + 1 < cols) errors[k + cols + 1] += error;
        if (!mark) continue;
        radius = step * .56;
      }

      // Variable-area marks carry the tone. Retain the hue in their ink.
      const channel = (v: number) => style === 'matrix' ? (gray ? light * 255 : v) * 1.24 - 61
        : gray ? 21 : 21 + (v - Math.min(r, g, b)) * 1.35;
      ctx.fillStyle = `rgb(${channel(r)} ${channel(g)} ${channel(b)})`;
      if (style === 'square' || style === 'bayer') {
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    // Clip the paper and dots to the original full-resolution silhouette.
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    drawSource();
    ctx.restore();
  }

  canvas.style.filter = gray && style === 'none' ? 'grayscale(1)' : '';
  if (grain) {
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = frame.data;
    // Fixed grain stays in place when changing photos or adjusting strength.
    seed = 531;
    for (let y = 0; y < canvas.height; y += 2) for (let x = 0; x < canvas.width; x += 2) {
      const noise = (random() + random() - 1) * grain * 1.6;
      for (const pos of [0, 1, canvas.width, canvas.width + 1]) {
        const k = (y * canvas.width + x + pos) * 4;
        for (let c = 0; c < 3; c++) pixels[k + c] += noise;
      }
    }
    ctx.putImageData(frame, 0, 0);
  }
  finishPortrait(ctx, width, height, settings);
}

export function portraitPreview() {
  const drawing = document.querySelector<HTMLElement>('.about-portrait-wrap');
  if (!drawing) return;
  const canvas = document.createElement('canvas');
  const photo = document.createElement('canvas');
  photo.width = width * scale;
  photo.height = height * scale;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Photo of Hugo Dettner Källander');
  const image = new Image();
  let selected = '';
  let pending = 0;
  return (settings: Record<string, string>) => {
    cancelAnimationFrame(pending);
    image.onload = null;
    if (settings.photo === 'drawing') {
      canvas.replaceWith(drawing);
      return;
    }
    const draw = () => {
      pending = requestAnimationFrame(() => {
        render(photo, image, settings);
        paintCutout(canvas, photo, scale, settings.cutout, +settings.outlineWidth);
        drawing.replaceWith(canvas);
      });
    };
    image.onload = draw;
    if (settings.photo !== selected) {
      selected = settings.photo;
      image.src = selected === defaultPhoto ? portraitUrl : '/portraits.local/' + encodeURIComponent(selected);
    } else if (image.complete && image.naturalWidth) draw();
  };
}
