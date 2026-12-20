import { hash } from './handdrawn';

// Walk clockwise so the same outline can cut the image and carry the ink.
export function outline(w: number, h: number, corners: string, size: number, inset: number) {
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

// Use the same irregularities on every outline, even when changing filters.
export function roughOutline(d: string, torn: boolean) {
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  guide.setAttribute('d', d);
  const length = guide.getTotalLength();
  const count = Math.ceil(length / (torn ? .65 : 3));
  const points: string[] = [];
  for (let i = 0; i < count; i++) {
    const s = i * length / count;
    const { x, y } = guide.getPointAtLength(s);
    const offset = (t: number) => torn
      ? 1.15 * hash(t) + .98 * Math.sin(t * .17) + .65 * Math.cos(t * .49)
      : .14 * hash(t) + .26 * Math.sin(t * .12);
    points.push((x + offset(s)).toFixed(2) + ' ' + (y + offset(s + 45)).toFixed(2));
  }
  return 'M' + points.join('L') + 'Z';
}
