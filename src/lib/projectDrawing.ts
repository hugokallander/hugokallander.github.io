import type { ProjectMotif } from '../projects';
import { toPath, type Pt } from './handdrawn';

export const durations: Record<ProjectMotif, number> = {
  bioengine: 1000,
  tandem: 1300,
  modelhub: 880,
  safecolab: 1110,
  agents24: 1050,
  pantheon: 1100,
  artifact: 2800,
  weaviate: 1050,
  hypha: 1500,
  dpo: 2000,
  ptex: 2100,
};

type Curve = (u: number) => Pt;
type Path = { d: string; fill: string; stroke: string; 'stroke-width': number; opacity: number };

const { PI, sin, cos } = Math;
const TAU = 2 * PI;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 0.5 - 0.5 * cos(PI * clamp(x));
const pulse = (x: number) => sin(PI * clamp(x)) ** 2;
const samples = (n: number, f: Curve) => Array.from({ length: n + 1 }, (_, j) => f(j / n));
const two = (f: (s: number) => void) => {
  f(-1);
  f(1);
};
const diamond = (x: number, y: number, w: number, h: number): Pt[] => [
  [x - w, y],
  [x, y - h],
  [x + w, y],
  [x, y + h],
];

// Center the drawing at a fixed size. The rails extend past the viewBox and are
// cropped by the band, so the marks keep their proportions on narrow cards.
export function projectDrawing(motif: ProjectMotif, t = 0, variant = '', rowGap = 16, offset = -8) {
  const paths: Path[] = [];
  const fg = 'currentColor',
    bg = 'var(--project-ink)';
  const half = 420,
    a = ease(t),
    b = pulse(t);
  const draw = (pts: Pt[], width = 1.18, color = fg, closed = false) => {
    paths.push({ d: toPath(pts, closed), stroke: color, fill: 'none', 'stroke-width': width, opacity: 1 });
  };
  const fill = (pts: Pt[], color = fg, opacity = 1) => {
    paths.push({ d: toPath(pts, true), stroke: 'none', fill: color, 'stroke-width': 0, opacity });
  };
  function line(x: number, y: number, X: number, Y: number, th = 1.2, col = fg) {
    const l = Math.hypot(X - x, Y - y) || 1,
      n = Math.max(2, Math.min(18, Math.ceil(l / 4))),
      q = 1.61 * motif.length + x * 0.16 + y * 0.27;
    const side = (k: number) =>
      samples(n, (u) => {
        const d =
          k * th * 0.5 * (1 + 0.14 * sin(q + u * 5) + 0.058 * cos(q + u * 17)) +
          0.115 * sin(u * 8 + q) * sin(u * PI);
        return [x + (X - x) * u - (d * (Y - y)) / l, y + (Y - y) * u + (d * (X - x)) / l];
      });
    fill([...side(1), ...side(-1).reverse()], col);
  }
  const poly = (pts: Pt[], inside: string | null = null, th = 1.2) => {
    if (inside) fill(pts, inside);
    pts.forEach(([x, y], j) => line(x, y, ...pts[(j + 1) % pts.length], th));
  };
  const rect = (x: number, y: number, W: number, H: number, inside: string | null = null, th = 1.16) =>
    poly(
      [
        [x, y],
        [x + W, y],
        [x + W, y + H],
        [x, y + H],
      ],
      inside,
      th,
    );
  const oval = (
    x: number,
    y: number,
    rx: number,
    ry = rx,
    inside: string | null = null,
    th = 1.18,
    rough = 0.015,
  ) => {
    const pts = samples(20, (u) => {
      const z = u * TAU,
        r = 1 + rough * (sin(3 * z + 0.9) + 0.45 * cos(5 * z));
      return [x + rx * r * cos(z), y + ry * r * sin(z)];
    });
    if (inside) fill(pts, inside);
    if (th) draw(pts, th, fg, true);
  };
  const dot = (x: number, y: number, r = 2.15, col = fg) => oval(x, y, r, r, col, 0);
  const ring = (x: number, y: number, r = 2.6) => oval(x, y, r, r, bg, 1.12);
  const rails = (d: number, y = 0) => {
    line(-half, y, -d, y);
    line(d, y, half, y);
  };
  const arc = (x: number, y: number, r: number, start: number, end: number, th = 1.2) =>
    draw(
      samples(36, (u) => [x + r * cos(start + (end - start) * u), y + r * sin(start + (end - start) * u)]),
      th,
    );
  const radial = (x: number, y: number, r: number, R: number, z: number, th = 1.15) =>
    line(x + r * cos(z), y + r * sin(z), x + R * cos(z), y + R * sin(z), th);
  const pane = (x: number, y: number, W: number, H: number) => {
    rect(x, y, W, H, bg);
    line(x + 3, y + 4, x + W - 4, y + 4, 1.45);
    line(x + 3, y + 7.5, x + W - 6, y + 7.5, 0.87);
    line(x + 3, y + 11, x + W - 10, y + 11, 0.87);
  };

  switch (motif) {
    case 'tandem': {
      rails(30);
      [3, 6, 11, 5, 9, 15, 8, 4, 7, 3, 2].forEach((height, i) => {
        const x = (i - 5) * 5;
        const h = height * (1 - .5 * pulse(2 * t - i / 10));
        line(x, -h, x, h, 2.8);
      });
      break;
    }
    case 'bioengine': {
      rails(35);
      for (let n = 1; n >= -1; n--) {
        const y = n * (4.4 + 4 * b);
        poly(diamond(0, y, 24, 5.8), bg);
        oval(0, y, 6, 2.1, null, 0.9);
      }
      break;
    }
    case 'modelhub': {
      rails(43, 10);
      line(-43, 10, 43, 10, 1.65);
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 9,
          H = [14, 18, 16, 16, 13, 17, 14][i],
          y = 9 - H - (i === 3 ? 6 * b : 0);
        rect(x - 3.1, y, 6.2, H, i === 3 ? fg : bg, 1.05);
        line(x - 2, y + 3, x + 2, y + 3, 1, i === 3 ? bg : fg);
      }
      break;
    }
    case 'agents24': {
      rails(23);
      oval(0, 0, 10);
      for (let j = 0; j < 24; j++)
        radial(0, 0, 12, j % 6 === 0 ? 16 : 13.6, (j * TAU) / 24, j % 6 === 0 ? 1.5 : 0.92);
      radial(0, 0, 0, 8, -PI / 2 + a * TAU, 1.6);
      dot(0, 0, 1.8);
      break;
    }
    case 'pantheon': {
      if (variant === 'oculus') {
        rails(40, 11);
        line(-40, 11, 40, 11);
        draw(
          samples(48, (u) => [-34 * cos(PI * u), 10 - 23 * sin(PI * u)]),
          1.35,
        );
        line(-5, -13, 5, -13, 2.1);
        const x = -18 + 36 * a;
        draw(
          [
            [-4, -11],
            [x - 4, 10],
            [x + 4, 10],
            [4, -11],
          ],
          1.05,
        );
        for (const z of [-25, -18, 18, 25]) line(z, 4, z, 10);
        break;
      }
      if (variant === 'arcade') {
        rails(45, 11);
        line(-45, 11, 45, 11, 1.45);
        line(-40, -12, 40, -12);
        for (let k = -1; k <= 1; k++) {
          const x = k * 25;
          arc(x, 1, 11, PI, TAU, 1.25);
          two((s) => line(x + s * 11, 1, x + s * 11, 11, 1.5));
          dot(x, 3, 1.85 + 2.55 * pulse((t * 5 - k - 1) / 3));
        }
        break;
      }
      line(-half, 10, half, 10, 1.34);
      poly(
        [
          [-31, -5],
          [0, -14],
          [31, -5],
        ],
        null,
        1.35,
      );
      line(-26, -2, 26, -2);
      for (let j = -2; j <= 2; j++) {
        const x = j * 11;
        line(x, -2, x, 10, 1.68);
        line(x - 2, 0, x + 2, 0);
        line(x + 2, 1, x + 2, 9, 0.05 + 3 * pulse((t * 8 - j - 2) / 4));
      }
      dot(0, -8, 1.55);
      break;
    }
    case 'artifact': {
      rails(33, 13);
      line(-33, 13, 33, 13, 1.12);
      const cycle = Math.min(t, 1 - t);
      const lift = ease(cycle / 0.08);
      const slide = ease((cycle - 0.075) / 0.14);
      const paper = ease((cycle - 0.227) / 0.19);
      const x = -23 + 43 * slide;
      const y = -5 - 6 * lift;
      // The box masks the sheet below its rim. Keep its bottom inside the box.
      const top = 1.9 - 15.5 * paper;
      if (top < 0) pane(-12, top, 24, 8 - top);
      rect(-20, 0, 40, 13, bg, 1.23);
      rect(-5, 4.2, 10, 4.1, null, 1);
      rect(x, y, 46, 5, bg, 1.24);
      break;
    }
    case 'weaviate': {
      const radius = variant === 'radius';
      rails(53);
      const pts = [
        [-43, -7],
        [-38, 6],
        [-29, -2],
        [-23, 10],
        [-18, -9],
        [-11, 4],
        [3, -9],
        [12, 5],
        [23, -7],
        [30, 11],
        [37, 1],
        [43, -10],
      ];
      if (radius) oval(0, 0, 5 + 20 * b, 5 + 9 * b, null, 1.05);
      pts.forEach(([x, y], j) => {
        const match = j >= 5 && j <= 7;
        const k =
          !radius && match
            ? pulse((t - (j - 5) * 0.11) / 0.78)
            : radius
              ? clamp((1.1 - Math.hypot(x / (5 + 20 * b), y / (5 + 9 * b))) * 6)
              : 0;
        if (!radius && match) line(0, 0, x * (0.5 + 0.5 * k), y * (0.5 + 0.5 * k), 0.72 + 0.8 * k);
        dot(x, y, 1.48 + k * 1.48);
      });
      ring(0, 0, 3.3);
      dot(0, 0, 1);
      break;
    }
    case 'dpo': {
      rails(42, 12);
      line(-42, 12, 42, 12);
      poly(
        [
          [-6, 12],
          [0, -1],
          [6, 12],
        ],
        bg,
      );
      const z = -0.08 + 0.31 * b;
      line(-32, -2 - 32 * z, 32, -2 + 32 * z, 1.5);
      ring(-31, -5 - 31 * z, 3.2);
      dot(31, -5 + 31 * z, 3.2);
      dot(0, -2, 2);
      break;
    }
    case 'ptex': {
      rails(24);
      const lead = variant === 'early' ? 0.14 : 0;
      const rotation = ease((t - lead) / 0.72);
      const glow = ease(t / 0.125) * (1 - ease((t - 0.86) / 0.14));
      const done = rotation === 1;
      const angle = 0.52 + PI * 0.5 * (done ? 0 : rotation);
      const p = (x: number, z: number, y: number): Pt => [
        11 * (x * cos(angle) - z * sin(angle)),
        4.5 * (x * sin(angle) + z * cos(angle)) + 7.5 * y,
      ];
      const faces: Pt[] = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      const visible = [];
      for (let j = 0; j < 4; j++) {
        const f = faces[j],
          g = faces[(j + 1) % 4];
        if (p(...f, 0)[0] > p(...g, 0)[0]) {
          const face = [p(...f, 1), p(...g, 1), p(...g, -1), p(...f, -1)];
          visible.push(face);
          if (j === (done ? 2 : 1)) {
            fill(face, fg, glow);
          }
        }
      }
      for (const face of visible) draw(face, 1.09, fg, true);
      draw(
        faces.map((f) => p(...f, -1)),
        1.12,
        fg,
        true,
      );
      dot(0, -7.5, 1.67);
      break;
    }
    case 'hypha': {
      const loops = variant === 'four' ? 4 : 3;
      const L = 16.5 * loops;
      rails(L);
      const ribbon = (fn: Curve, u = 0, v = 1, width = 1.25, ink = fg) =>
        draw(
          samples(Math.max(8, Math.ceil(135 * (v - u))), (q) => fn(u + (v - u) * q)),
          width,
          ink,
        );
      const bead = (fn: Curve, u: number, box = false) => {
        const [x, y] = fn(u);
        if (box) rect(x - 2.25, y - 2.25, 4.5, 4.5, bg, 1.06);
        else ring(x, y, 2.55);
      };
      const signal = (fn: Curve, u: number) => {
        const [x, y] = fn(u),
          r = Math.min(1, Math.min(u, 1 - u) * 12);
        dot(x, y, 3.15 * r, bg);
        dot(x, y, 2.18 * r);
      };
      const strand =
        (s: number): Curve =>
        (u) => {
          const f = s * sin(u * loops * PI);
          return [(2 * u - 1) * L + offset * 0.5 * f, rowGap * 0.5 * f];
        };
      two((s) => ribbon(strand(s)));
      for (let j = 1; j < loops; j++) {
        const u = j / loops,
          f = strand((j % 2 ? 1 : -1) * (offset < 0 ? -1 : 1));
        const gap = 0.128 / loops / (1 + Math.abs(offset) * 0.024);
        ribbon(f, u - gap, u + gap, 4.5, bg);
        ribbon(f, u - gap - 0.006, u + gap + 0.006, 1.37);
      }
      for (let j = 0; j < loops; j++) {
        const u = (j + 0.5) / loops;
        const s = j % 2 ? 1 : -1;
        bead(strand(s), u, j % 2 === 1);
        bead(strand(-s), u, j % 2 === 0);
      }
      const progress = 0.8 * t + 0.2 * a;
      signal(strand(1), progress);
      signal(strand(-1), progress);
      break;
    }
    case 'safecolab': {
      const shape = (cx: number, cy: number, r: number): Pt[] => {
        const side: Pt[] = [];
        const part = (
          x0: number,
          y0: number,
          x1: number,
          y1: number,
          x2: number,
          y2: number,
          x3: number,
          y3: number,
        ) =>
          side.push(
            ...samples(14, (u) => {
              const v = 1 - u;
              return [
                v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3,
                v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3,
              ];
            }),
          );
        part(0, -14, 3, -11.6, 8.5, -10.3, 12, -10.1);
        part(12, -10.1, 12.2, 2.4, 10.6, 8, 0, 14.4);
        return [
          ...side,
          ...side
            .slice()
            .reverse()
            .map(([x, y]) => [-x, y]),
        ].map(([x, y]) => [cx + x * r, cy + y * r]);
      };
      function shield(x: number, y: number, r: number, width = 1.3, inside = bg) {
        const outline = shape(x, y, r);
        if (inside) fill(outline, inside);
        draw(outline, width, fg, true);
      }
      rails(14);
      shield(0, 0, 1.05);
      if (variant === 'double') shield(0, 0, 0.79, 1.02);
      two((s) => {
        ring(s * 43, 0, 3);
        dot(s * 43, 0, 1.1);
      });
      const progress = ease((t - 0.02) / 0.96);
      const x = -43 + 86 * progress;
      if (Math.abs(x) > 14) dot(x, 0, 2.1);
      const expand = pulse((t - 0.23) / 0.54);
      ring(0, -1.7, 2.45 + 1.17 * expand);
      line(0, 0.9, 0, 4.3, 1.65);
      dot(0, -1.7, 1.85 * expand);
      break;
    }
  }
  return paths;
}
