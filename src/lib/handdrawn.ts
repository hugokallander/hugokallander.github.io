export const fmt = (n: number) => n.toFixed(1);

export const toPath = (pts: Array<[number, number]>, close = false) =>
  'M' + pts.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join('L') + (close ? 'Z' : '');

export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return (s - Math.floor(s)) * 2 - 1;
}

export const WOBBLE = 0.62;

// Smooth multi-harmonic perpendicular drift approximating a steady hand with a fineliner.
export function handDrift(u: number, seed: number, amp: number) {
  return (
    amp *
    WOBBLE *
    (0.5 * Math.sin(u * 0.075 + seed * 1.7) +
      0.33 * Math.sin(u * 0.19 + seed * 4.3) +
      0.17 * Math.sin(u * 0.43 + seed * 8.1))
  );
}

export function handLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
  amp = 0.85,
  stepLen = 9,
  pinEnds = false,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const segs = Math.max(2, Math.round(dist / stepLen));
  const nx = dist ? -dy / dist : 0;
  const ny = dist ? dx / dist : 1;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const taper = pinEnds ? Math.sin(Math.PI * t) ** 0.55 : 1;
    const off = handDrift(t * dist, seed, amp) * taper;
    pts.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]);
  }
  return toPath(pts);
}

export function handRail(x0: number, x1: number, yAt: (x: number) => number, stepLen = 9) {
  const segs = Math.max(2, Math.round((x1 - x0) / stepLen));
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= segs; i++) {
    const x = x0 + ((x1 - x0) * i) / segs;
    pts.push([x, yAt(x)]);
  }
  return toPath(pts);
}

export function handCircle(cx: number, cy: number, r: number, seed: number, amp = 0.24, segs = 16) {
  return handEllipse(cx, cy, r, r, seed, amp, segs);
}

export function handEllipse(cx: number, cy: number, rx: number, ry: number, seed: number, amp = 0.28, segs = 20) {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const dr = amp * WOBBLE * (0.62 * Math.sin(a * 2 + seed * 1.9) + 0.38 * Math.cos(a * 3 - seed * 3.1));
    pts.push([cx + Math.cos(a) * (rx + dr), cy + Math.sin(a) * (ry + dr)]);
  }
  return toPath(pts, true);
}

export function handRoundedRect(cx: number, cy: number, w: number, h: number, r: number, seed: number, amp = 0.42) {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  const angle = hash(seed * 5.3) * 0.018 * WOBBLE;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const raw: Array<[number, number]> = [];

  const pushArc = (acx: number, acy: number, a0: number, a1: number, steps: number) => {
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      raw.push([acx + Math.cos(a) * rad, acy + Math.sin(a) * rad]);
    }
  };
  const pushEdge = (ax: number, ay: number, bx: number, by: number, steps: number) => {
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      raw.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
  };

  const arcSteps = rad >= 4 ? 7 : 3;
  const hSteps = Math.max(3, Math.round((w - 2 * rad) / 4.5));
  const vSteps = Math.max(2, Math.round((h - 2 * rad) / 4.5));
  pushArc(hw - rad, -hh + rad, -Math.PI / 2, 0, arcSteps);
  pushEdge(hw, -hh + rad, hw, hh - rad, vSteps);
  pushArc(hw - rad, hh - rad, 0, Math.PI / 2, arcSteps);
  pushEdge(hw - rad, hh, -hw + rad, hh, hSteps);
  pushArc(-hw + rad, hh - rad, Math.PI / 2, Math.PI, arcSteps);
  pushEdge(-hw, hh - rad, -hw, -hh + rad, vSteps);
  pushArc(-hw + rad, -hh + rad, Math.PI, Math.PI * 1.5, arcSteps);
  pushEdge(-hw + rad, -hh, hw - rad, -hh, hSteps);

  const perim = raw.length;
  const pts: Array<[number, number]> = raw.map(([lx, ly], i) => {
    const a = (i / perim) * Math.PI * 2;
    const wobble =
      amp *
      WOBBLE *
      (0.55 * Math.sin(a * 2 + seed * 2.3) +
        0.3 * Math.cos(a * 3 + seed * 4.7) +
        0.15 * Math.sin(a * 5 - seed * 1.4));
    const len = Math.hypot(lx, ly) || 1;
    const wx = lx + (lx / len) * wobble;
    const wy = ly + (ly / len) * wobble;
    return [cx + wx * ca - wy * sa, cy + wx * sa + wy * ca];
  });
  return toPath(pts, true);
}

export function cubicPt(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number,
): [number, number] {
  const m = 1 - t;
  return [
    m ** 3 * p0[0] + 3 * m ** 2 * t * p1[0] + 3 * m * t ** 2 * p2[0] + t ** 3 * p3[0],
    m ** 3 * p0[1] + 3 * m ** 2 * t * p1[1] + 3 * m * t ** 2 * p2[1] + t ** 3 * p3[1],
  ];
}
