export const fmt = (n: number) => n.toFixed(1);
export const fmt2 = (n: number) => n.toFixed(2);

export type Pt = [number, number];

export const toPath = (pts: Pt[], close = false) =>
  'M' + pts.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join('L') + (close ? 'Z' : '');

const toFinePath = (pts: Pt[], close = false) =>
  'M' + pts.map((p) => `${fmt2(p[0])} ${fmt2(p[1])}`).join('L') + (close ? 'Z' : '');

export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return (s - Math.floor(s)) * 2 - 1;
}

// Practically straight arm-drawn line; warmth comes from nib thickness variation rather than wobble.
export const WOBBLE = 0.05;
// Global multiplier for nib thickness variation along strokes and curves.
export const PRESSURE = 1.44;

export function handDrift(u: number, seed: number, amp: number) {
  return (
    amp *
    WOBBLE *
    (0.62 * Math.sin(u * 0.026 + seed * 1.7) +
      0.3 * Math.sin(u * 0.064 + seed * 4.3) +
      0.08 * Math.sin(u * 0.15 + seed * 8.1))
  );
}

// Smooth organic nib-pressure modulation centered at 1.
function pressureWave(s: number, seed: number, depth: number) {
  return (
    1 +
    depth *
      (0.56 * Math.sin(s * 0.036 + seed * 2.1) +
        0.3 * Math.cos(s * 0.088 - seed * 3.7) +
        0.14 * Math.sin(s * 0.19 + seed * 5.3))
  );
}

export function sampleHandLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
  amp = 0.85,
  stepLen = 9,
  pinEnds = false,
): Pt[] {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const segs = Math.max(2, Math.round(dist / stepLen));
  const nx = dist ? -dy / dist : 0;
  const ny = dist ? dx / dist : 1;
  const pts: Pt[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const taper = pinEnds ? Math.sin(Math.PI * t) ** 0.65 : 1;
    const off = handDrift(t * dist, seed, amp) * taper;
    pts.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]);
  }
  return pts;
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
  return toPath(sampleHandLine(x0, y0, x1, y1, seed, amp, stepLen, pinEnds));
}

export function sampleHandRail(x0: number, x1: number, yAt: (x: number) => number, stepLen = 9): Pt[] {
  const segs = Math.max(2, Math.round((x1 - x0) / stepLen));
  const pts: Pt[] = [];
  for (let i = 0; i <= segs; i++) {
    const x = x0 + ((x1 - x0) * i) / segs;
    pts.push([x, yAt(x)]);
  }
  return pts;
}

export function handRail(x0: number, x1: number, yAt: (x: number) => number, stepLen = 9) {
  return toPath(sampleHandRail(x0, x1, yAt, stepLen));
}

export type RibbonProfile = 'frame' | 'rail' | 'stroke' | 'tick' | 'taperStart' | 'taperEnd';

export interface RibbonOptions {
  profile?: RibbonProfile;
  depth?: number;
  nibBias?: number;
  extendStart?: number;
  extendEnd?: number;
  pinStartWidth?: number;
  pinEndWidth?: number;
}

// Converts an open polyline into a filled closed contour simulating variable nib pressure.
export function inkRibbon(pts: Pt[], baseWidth: number, seed: number, opts: RibbonOptions = {}) {
  const n = pts.length;
  if (n < 2) return '';
  const {
    profile = 'stroke',
    depth = 0.3,
    nibBias = 0.16,
    extendStart = 0,
    extendEnd = 0,
    pinStartWidth,
    pinEndWidth,
  } = opts;

  const work: Pt[] = pts.map((p) => [p[0], p[1]]);
  if (extendStart) {
    const dx = work[1][0] - work[0][0];
    const dy = work[1][1] - work[0][1];
    const d = Math.hypot(dx, dy) || 1;
    work[0] = [work[0][0] - (dx / d) * extendStart, work[0][1] - (dy / d) * extendStart];
  }
  if (extendEnd) {
    const dx = work[n - 1][0] - work[n - 2][0];
    const dy = work[n - 1][1] - work[n - 2][1];
    const d = Math.hypot(dx, dy) || 1;
    work[n - 1] = [work[n - 1][0] + (dx / d) * extendEnd, work[n - 1][1] + (dy / d) * extendEnd];
  }

  const dists = [0];
  for (let i = 1; i < n; i++) {
    dists.push(dists[i - 1] + Math.hypot(work[i][0] - work[i - 1][0], work[i][1] - work[i - 1][1]));
  }
  const total = dists[n - 1] || 1;

  const upper: Pt[] = [];
  const lower: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const pPrev = work[Math.max(0, i - 1)];
    const pNext = work[Math.min(n - 1, i + 1)];
    const txRaw = pNext[0] - pPrev[0];
    const tyRaw = pNext[1] - pPrev[1];
    const len = Math.hypot(txRaw, tyRaw) || 1;
    const tx = txRaw / len;
    const ty = tyRaw / len;
    const nx = -ty;
    const ny = tx;

    const s = dists[i];
    const t = s / total;

    // Slight dip-nib preference: downstrokes / steep diagonals carry a touch more ink.
    const angleFactor = 1 + nibBias * 1.15 * (Math.abs(ty * 0.86 + tx * 0.5) - 0.56);
    let shape = 1;
    if (profile === 'frame') {
      // Slight ink landing weight near corners, relaxing lightly across the fast sweep.
      const startPool = 0.29 * Math.exp(-t / 0.12);
      const endPool = 0.29 * Math.exp(-(1 - t) / 0.12);
      shape = 0.9 + startPool + endPool;
    } else if (profile === 'rail') {
      // Subtle swelled-rule lift across the span with poised, slightly lighter ends.
      const swell = 0.2 * Math.sin(Math.PI * t);
      shape = 0.86 + swell;
    } else if (profile === 'tick') {
      // Swift downward flick: weighted at baseline (t = 0), crisply tapered at tip (t = 1).
      shape = 1.24 - 0.62 * t ** 1.15;
    } else if (profile === 'taperStart') {
      shape = 0.54 + 0.56 * t ** 0.7;
    } else if (profile === 'taperEnd') {
      shape = 0.54 + 0.56 * (1 - t) ** 0.7;
    }

    let w = baseWidth * shape * pressureWave(s, seed, depth * PRESSURE) * angleFactor;
    if (pinStartWidth !== undefined && t < 0.16) {
      const k = t / 0.16;
      const ease = k * k * (3 - 2 * k);
      w = pinStartWidth + (w - pinStartWidth) * ease;
    }
    if (pinEndWidth !== undefined && t > 0.84) {
      const k = (1 - t) / 0.16;
      const ease = k * k * (3 - 2 * k);
      w = pinEndWidth + (w - pinEndWidth) * ease;
    }

    const hw = Math.max(0.24, w * 0.5);
    upper.push([work[i][0] + nx * hw, work[i][1] + ny * hw]);
    lower.push([work[i][0] - nx * hw, work[i][1] - ny * hw]);
  }

  return toFinePath([...upper, ...lower.reverse()], true);
}

export function inkLineRibbon(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  baseWidth: number,
  seed: number,
  amp = 0.85,
  stepLen = 9,
  pinEnds = true,
  opts: RibbonOptions = {},
) {
  const pts = sampleHandLine(x0, y0, x1, y1, seed, amp, stepLen, pinEnds);
  return inkRibbon(pts, baseWidth, seed + 13.7, opts);
}

// Converts a closed loop into an even-odd ring with subtle oblique nib contrast.
export function inkClosedRibbon(pts: Pt[], baseWidth: number, seed: number, nibBias = 0.24, depth = 0.18) {
  const n = pts.length;
  if (n < 3) return '';
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    if (i > 0) s += Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    const txRaw = next[0] - prev[0];
    const tyRaw = next[1] - prev[1];
    const len = Math.hypot(txRaw, tyRaw) || 1;
    const tx = txRaw / len;
    const ty = tyRaw / len;
    const nx = -ty;
    const ny = tx;
    const angleFactor = 1 + nibBias * 1.18 * (Math.abs(ty * 0.86 + tx * 0.5) - 0.52);
    const wave = 1 + depth * PRESSURE * Math.sin((i / n) * Math.PI * 2 + seed * 1.9);
    const hw = Math.max(0.26, baseWidth * 0.5 * angleFactor * wave);
    outer.push([curr[0] + nx * hw, curr[1] + ny * hw]);
    inner.push([curr[0] - nx * hw, curr[1] - ny * hw]);
  }
  return `${toFinePath(outer, true)}${toFinePath(inner.reverse(), true)}`;
}

export function sampleHandEllipse(cx: number, cy: number, rx: number, ry: number, seed: number, amp = 0.28, segs = 20): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const dr = amp * WOBBLE * (0.62 * Math.sin(a * 2 + seed * 1.9) + 0.38 * Math.cos(a * 3 - seed * 3.1));
    pts.push([cx + Math.cos(a) * (rx + dr), cy + Math.sin(a) * (ry + dr)]);
  }
  return pts;
}

export function handCircle(cx: number, cy: number, r: number, seed: number, amp = 0.24, segs = 16) {
  return toPath(sampleHandEllipse(cx, cy, r, r, seed, amp, segs), true);
}

export function handEllipse(cx: number, cy: number, rx: number, ry: number, seed: number, amp = 0.28, segs = 20) {
  return toPath(sampleHandEllipse(cx, cy, rx, ry, seed, amp, segs), true);
}

export function sampleHandRoundedRect(cx: number, cy: number, w: number, h: number, r: number, seed: number, amp = 0.42): Pt[] {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  const angle = hash(seed * 5.3) * 0.018 * WOBBLE;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const raw: Pt[] = [];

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
  return raw.map(([lx, ly], i) => {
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
}

export function handRoundedRect(cx: number, cy: number, w: number, h: number, r: number, seed: number, amp = 0.42) {
  return toPath(sampleHandRoundedRect(cx, cy, w, h, r, seed, amp), true);
}

// Deterministic crisp solid round vector stipple specks of varied tiny sizes (zero blur, full opacity),
// packed into a single SVG path so each frieze adds only 1 DOM node.
export function inkGrainPath(x: number, y: number, w: number, h: number, seed: number): string {
  const count = Math.round((w * h) / 115);
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const u1 = (hash(seed * 31.7 + i * 1.61803) + 1) * 0.5;
    const u2 = (hash(seed * 53.3 + i * 2.71828) + 1) * 0.5;
    const u3 = (hash(seed * 79.1 + i * 3.14159) + 1) * 0.5;
    // Mostly fine pinpoints (0.16–0.32) with an occasional larger pore up to ~0.88
    const r = 0.16 + u3 ** 3.1 * 0.72;
    const cx = x + u1 * w;
    const cy = y + u2 * h;
    const rs = fmt2(r);
    const d2 = fmt2(r * 2);
    parts.push(`M${fmt(cx - r)} ${fmt(cy)}a${rs} ${rs} 0 1 0 ${d2} 0a${rs} ${rs} 0 1 0 -${d2} 0`);
  }
  return parts.join('');
}

// Filled rectangle whose four edges carry subtle nib-pressure thickness variation (like a hand-cut block print).
export function inkBandPath(x: number, y: number, w: number, h: number, seed: number, depth = 0.36) {
  const edgePts = (x0: number, y0: number, x1: number, y1: number, sSeed: number, stepLen: number): Pt[] => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const segs = Math.max(4, Math.round(dist / stepLen));
    // Outward normal for clockwise traversal (top -> right -> bottom -> left)
    const nx = dist ? dy / dist : 0;
    const ny = dist ? -dx / dist : -1;
    const pts: Pt[] = [];
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      const s = t * dist;
      const cornerPool = 0.2 * Math.exp(-t / 0.1) + 0.2 * Math.exp(-(1 - t) / 0.1);
      const swell = (pressureWave(s, sSeed, depth * PRESSURE) - 1) * 0.88 + cornerPool;
      const drift = handDrift(s, sSeed + 7, 0.5) * Math.sin(Math.PI * t);
      const out = swell + drift;
      pts.push([x0 + dx * t + nx * out, y0 + dy * t + ny * out]);
    }
    return pts;
  };
  const top = edgePts(x, y, x + w, y, seed + 1, 12);
  const right = edgePts(x + w, y, x + w, y + h, seed + 2, 6);
  const bottom = edgePts(x + w, y + h, x, y + h, seed + 3, 12);
  const left = edgePts(x, y + h, x, y, seed + 4, 6);
  return toFinePath([...top, ...right, ...bottom, ...left], true);
}

export function cubicPt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const m = 1 - t;
  return [
    m ** 3 * p0[0] + 3 * m ** 2 * t * p1[0] + 3 * m * t ** 2 * p2[0] + t ** 3 * p3[0],
    m ** 3 * p0[1] + 3 * m ** 2 * t * p1[1] + 3 * m * t ** 2 * p2[1] + t ** 3 * p3[1],
  ];
}
