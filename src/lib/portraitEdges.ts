import { hash } from './handdrawn';

// Walk clockwise so the same outline can cut the image and carry the ink.
function outline(w: number, h: number, corners: string, size: number, inset: number) {
  const x = w - inset, y = h - inset;
  const half = w / 2 - inset;
  if (corners === 'oval') {
    const arc = `A${half} ${h / 2 - inset} 0 0 1`;
    return `M${w/2} ${inset} ${arc} ${w/2} ${y} ${arc} ${w/2} ${inset}Z`;
  }
  if (corners === 'arch') {
    return `M${inset} ${y}V${w/2}A${half} ${half} 0 0 1 ${x} ${w/2}V${y}Z`;
  }
  if (corners === 'square') return `M${inset} ${inset}H${x}V${y}H${inset}Z`;

  // Keep the frame parallel to the photo. A concave corner grows inward,
  // while a clipped corner moves along a 45-degree diagonal.
  const scoop = corners === 'scoop';
  const radius = scoop ? size + inset : size - inset;
  const a = scoop ? Math.sqrt(radius ** 2 - inset ** 2)
    : Math.max(inset, corners === 'cut' ? size + (Math.SQRT2 - 1) * inset : size);
  const turn = corners === 'cut' || radius <= 0 ? 'L' : `A${radius} ${radius} 0 0 ${scoop ? 0 : 1} `;
  return `M${a} ${inset}H${w-a}${turn}${x} ${a}V${h-a}${turn}${w-a} ${y}H${a}${turn}${inset} ${h-a}V${a}${turn}${a} ${inset}Z`;
}

// Use the same irregularities on every photo, even when changing filters.
function roughPath(d: string, torn: boolean) {
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  guide.setAttribute('d', d);
  const length = guide.getTotalLength();
  const count = Math.ceil(length / (torn ? .65 : 3));
  const path = new Path2D();
  for (let i = 0; i < count; i++) {
    const s = i * length / count;
    const { x, y } = guide.getPointAtLength(s);
    const offset = (t: number) => torn
      ? 1.15 * hash(t) + .98 * Math.sin(t * .17) + .65 * Math.cos(t * .49)
      : .14 * hash(t) + .26 * Math.sin(t * .12);
    path.lineTo(x + offset(s), y + offset(s + 45));
  }
  path.closePath();
  return path;
}

export function finishPortrait(ctx: CanvasRenderingContext2D, width: number, height: number, settings: Record<string, string>) {
  const { photoCorners: corners, photoEdge: edge } = settings;
  if (corners === 'square' && edge === 'clean') return;

  const shape = (inset: number) => outline(width, height, corners, +settings.cornerSize, inset);
  const inset = edge === 'torn' ? 3 : edge === 'double' ? 7 : edge === 'ink' ? 4 : 0;
  const path = edge === 'torn' ? roughPath(shape(inset), true) : new Path2D(shape(inset));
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
    ctx.stroke(edge === 'ink' ? roughPath(shape(1), false) : new Path2D(shape(1)));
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
