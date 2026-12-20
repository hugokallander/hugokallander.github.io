import { hash } from './handdrawn';
import { outline, roughOutline } from './edgePaths';

// Fixed value noise keeps paper fibres in the same place across photos and filters.
const fibres = Float32Array.from({ length: 4096 }, (_, i) => hash(i + 97));
function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y);
  const a = x - i, b = y - j;
  const k = i + 137 * j;
  return (1 - b) * ((1 - a) * fibres[k & 4095] + a * fibres[(k + 1) & 4095])
    + b * ((1 - a) * fibres[(k + 137) & 4095] + a * fibres[(k + 138) & 4095]);
}

// Only erode the existing alpha. In particular, never put paper behind the cutout.
function textureEdge(ctx: CanvasRenderingContext2D, shape: (inset: number) => string, edge: string) {
  const { width, height } = ctx.canvas;
  const scale = ctx.getTransform().a;
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const layer = mask.getContext('2d')!;
  layer.scale(scale, scale);
  // Nested silhouettes encode distance from the edge, including curved corners.
  const depth = 24;
  for (let i = 1; i <= depth * 2; i++) {
    layer.fillStyle = 'rgb(' + i * 5 + ' 0 0)';
    layer.fill(new Path2D(shape(i / 2)));
  }
  const distance = layer.getImageData(0, 0, width, height).data;
  const pixels = ctx.getImageData(0, 0, width, height);
  for (let k = 0; k < distance.length; k += 4) {
    const d = distance[k] / 10;
    if (d >= depth || !pixels.data[k + 3]) continue;
    const x = (k / 4 % width) / scale, y = Math.floor(k / 4 / width) / scale;
    const grain = noise(2.4 * x, 2.4 * y);
    const coarse = noise(.075 * x, .075 * y);
    const speck = noise(.68 * x, .68 * y);
    let coverage: number;
    switch (edge) {
      case 'deckle':
        coverage = d - 2.6 + 1.5 * coarse + .9 * speck + 1.6 * grain;
        break;
      case 'rip':
        coverage = d - 6 + 4 * noise(x / 23, y / 23) + 2.4 * noise(x / 5, y / 5) + 1.6 * speck + grain;
        break;
      case 'fleck':
        coverage = d - 5 + 2.5 * coarse + 6 * speck + 4.5 * grain;
        break;
      case 'brush':
        coverage = d - 7 + 4 * coarse + 8 * noise(x * 1.3 + y * .23, y / 14) + 2 * grain;
        break;
      case 'screen': {
        // A rotated screen of dots grows from pinpoints to solid ink.
        const u = (.94 * x + .342 * y) / 3.2;
        const v = (.94 * y - .342 * x) / 3.2;
        const radius = Math.hypot(u - Math.round(u), v - Math.round(v));
        coverage = (d / 28 - radius) * 9;
        break;
      }
      default:
        coverage = d - 10 + 3 * coarse + 10 * speck + 7 * grain;
    }
    pixels.data[k + 3] *= Math.max(0, Math.min(1, coverage + .5));
  }
  ctx.putImageData(pixels, 0, 0);
}

export function finishPortrait(ctx: CanvasRenderingContext2D, width: number, height: number, settings: Record<string, string>) {
  const { photoCorners: corners, photoEdge: edge } = settings;
  if (corners === 'square' && edge === 'clean') return;

  const shape = (inset: number) => outline(width, height, corners, +settings.cornerSize, inset);
  if (['deckle', 'rip', 'fleck', 'brush', 'screen', 'dust'].includes(edge)) {
    textureEdge(ctx, shape, edge);
    return;
  }
  const inset = edge === 'torn' ? 3 : edge === 'double' ? 7 : edge === 'ink' ? 4 : 0;
  const path = edge === 'torn' ? new Path2D(roughOutline(shape(inset), true)) : new Path2D(shape(inset));
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = '#000';
  ctx.fill(path);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (edge === 'ink' || edge === 'double') {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#24231f';
    ctx.lineWidth = 1.3;
    ctx.stroke(edge === 'ink' ? new Path2D(roughOutline(shape(1), false)) : new Path2D(shape(1)));
    if (edge === 'double') {
      ctx.lineWidth = .75;
      ctx.stroke(new Path2D(shape(3.75)));
    }
  } else if (edge === 'stamp') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 5.2;
    ctx.setLineDash([.1, 7.9]);
    ctx.stroke(path);
  } else if (edge === 'fade') {
    // Layer broken rows of pinholes, densest at the perimeter.
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 30; i++) {
      ctx.lineWidth = 2.4 - i * .06;
      ctx.setLineDash([.1, 2.5 + i * .21]);
      ctx.lineDashOffset = 5 * hash(i);
      ctx.stroke(new Path2D(shape(i * .49)));
    }
  }
  ctx.restore();
}
