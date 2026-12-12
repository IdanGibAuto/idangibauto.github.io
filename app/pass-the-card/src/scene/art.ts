// The paper-cut art of the pop-up card, drawn in code on 2D canvases: the cover,
// the sky inside it, the ground it stands on and the layers that pop up, for each
// occasion. Nothing here is an image file; every shape is made below.
//
// Every drawing works in card units, the same units as the 3D scene (popup.ts):
// x runs from -0.8 (left) to 0.8 (right) across the card, y runs up from 0 at the
// fold where a layer is glued. So a circle of radius 0.1 is the same size on any layer.
import { OCCASIONS, known } from '../lib';
import { coverLook, skyOf } from './look';

/** The card: page width, page depth (from the fold to the edge) and thickness, in scene units. */
export const CARD = { w: 1.6, d: 1.1, t: 0.014 };

/** The display face of the card's words. Fraunces covers Latin; the Hebrew face covers Hebrew. */
export const TITLE_FONT = '"Fraunces", "Playpen Sans Hebrew Medium", Georgia, serif';

const TAU = Math.PI * 2;

/** A small seeded random generator, so a card is drawn the same way every time. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draws in card units on a canvas: x from -w/2 to w/2, y up from 0 to `units` high. */
export class Pen {
  readonly ctx: CanvasRenderingContext2D;
  /** Pixels per card unit. */
  readonly s: number;
  readonly rand: () => number;

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly height: number,
    pxPerUnit: number,
    seed = 7,
  ) {
    this.s = pxPerUnit;
    canvas.width = Math.round(CARD.w * pxPerUnit);
    canvas.height = Math.round(height * pxPerUnit);
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    this.rand = random(seed);
    this.units();
  }

  /** Back to card units (y up). */
  units(): void {
    this.ctx.setTransform(this.s, 0, 0, -this.s, this.canvas.width / 2, this.canvas.height);
  }

  /** x in pixels, from card units. */
  px(x: number): number {
    return this.canvas.width / 2 + x * this.s;
  }

  /** y in pixels (down), from card units (up). */
  py(y: number): number {
    return this.canvas.height - y * this.s;
  }

  fill(color: string | CanvasGradient, build: () => void): void {
    const c = this.ctx;
    c.beginPath();
    build();
    c.fillStyle = color;
    c.fill();
  }

  stroke(color: string, width: number, build: () => void): void {
    const c = this.ctx;
    c.beginPath();
    build();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }

  circle(x: number, y: number, r: number): void {
    this.ctx.moveTo(x + r, y);
    this.ctx.arc(x, y, r, 0, TAU);
  }

  ellipse(x: number, y: number, rx: number, ry: number, rot = 0): void {
    this.ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
    this.ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  }

  poly(points: number[]): void {
    this.ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) this.ctx.lineTo(points[i], points[i + 1]);
    this.ctx.closePath();
  }

  rrect(x: number, y: number, w: number, h: number, r: number): void {
    const c = this.ctx;
    const k = Math.min(r, w / 2, h / 2);
    c.moveTo(x + k, y);
    c.lineTo(x + w - k, y);
    c.quadraticCurveTo(x + w, y, x + w, y + k);
    c.lineTo(x + w, y + h - k);
    c.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
    c.lineTo(x + k, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - k);
    c.lineTo(x, y + k);
    c.quadraticCurveTo(x, y, x + k, y);
    c.closePath();
  }

  /** A band from the bottom up to a wavy line: y = base + the sum of the waves. */
  band(base: number, waves: [number, number, number][], from = -0.8, to = 0.8): void {
    const c = this.ctx;
    c.moveTo(from, 0);
    for (let x = from; x <= to + 1e-6; x += 0.01) {
      let y = base;
      for (const [freq, phase, amp] of waves) y += amp * Math.sin(freq * x + phase);
      c.lineTo(x, y);
    }
    c.lineTo(to, 0);
    c.closePath();
  }

  /** A row of round bumps along the bottom, like clouds, bushes or snow drifts. */
  bumps(base: number, r: [number, number], from = -0.86, to = 0.86): void {
    const c = this.ctx;
    c.moveTo(from, 0);
    c.lineTo(from, base);
    let x = from;
    while (x < to) {
      const rr = r[0] + this.rand() * (r[1] - r[0]);
      c.arc(x + rr, base, rr, Math.PI, 0, true);
      x += rr * 2;
    }
    c.lineTo(x, 0);
    c.closePath();
  }

  /** A gradient from top to bottom, in card units. */
  vertical(top: string, bottom: string, y0 = this.height, y1 = 0): CanvasGradient {
    const g = this.ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }
}

// ---- Shapes ----

function star(p: Pen, x: number, y: number, r: number, inner = 0.45, points = 5, rot = 0): void {
  const pts: number[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = rot + Math.PI / 2 + (i * Math.PI) / points;
    const rr = i % 2 ? r * inner : r;
    pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  p.poly(pts);
}

function heart(p: Pen, x: number, y: number, s: number): void {
  const c = p.ctx;
  c.moveTo(x, y - s);
  c.bezierCurveTo(x - s * 1.25, y - s * 0.1, x - s * 1.05, y + s * 0.95, x, y + s * 0.42);
  c.bezierCurveTo(x + s * 1.05, y + s * 0.95, x + s * 1.25, y - s * 0.1, x, y - s);
  c.closePath();
}

function cloud(p: Pen, x: number, y: number, s: number, color: string): void {
  p.fill(color, () => {
    p.circle(x - s * 0.55, y + s * 0.05, s * 0.42);
    p.circle(x, y + s * 0.3, s * 0.55);
    p.circle(x + s * 0.55, y + s * 0.08, s * 0.4);
    p.rrect(x - s * 0.95, y - s * 0.3, s * 1.9, s * 0.5, s * 0.25);
  });
}

function sun(p: Pen, x: number, y: number, r: number, light: string, deep: string, rays = 0): void {
  if (rays) {
    p.fill(light, () => {
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * TAU;
        const b = a + Math.PI / rays / 1.4;
        const c = a - Math.PI / rays / 1.4;
        p.poly([
          x + Math.cos(c) * r * 1.15,
          y + Math.sin(c) * r * 1.15,
          x + Math.cos(a) * r * 1.85,
          y + Math.sin(a) * r * 1.85,
          x + Math.cos(b) * r * 1.15,
          y + Math.sin(b) * r * 1.15,
        ]);
      }
    });
  } else {
    p.fill(light, () => p.circle(x, y, r * 1.35));
  }
  p.fill(deep, () => p.circle(x, y, r));
}

/** A crescent: a disc, then a disc of the sky over it. */
function moon(p: Pen, x: number, y: number, r: number, color: string, sky: string | CanvasGradient): void {
  p.fill(color, () => p.circle(x, y, r));
  p.fill(sky, () => p.circle(x + r * 0.42, y + r * 0.28, r * 0.86));
}

function balloon(p: Pen, x: number, y: number, r: number, color: string, to: [number, number], string: string): void {
  p.stroke(string, 0.006, () => {
    p.ctx.moveTo(x, y - r * 1.18);
    p.ctx.bezierCurveTo(x - 0.03, y - r * 2, to[0] + 0.03, (y + to[1]) / 2, to[0], to[1]);
  });
  p.fill(color, () => {
    p.ellipse(x, y, r * 0.88, r * 1.08);
    p.poly([x - r * 0.14, y - r * 1.2, x + r * 0.14, y - r * 1.2, x, y - r * 1.02]);
  });
  p.fill('rgba(255,255,255,0.35)', () => p.ellipse(x - r * 0.38, y + r * 0.38, r * 0.16, r * 0.3, 0.5));
}

function flower(
  p: Pen,
  x: number,
  y: number,
  r: number,
  petals: number,
  color: string,
  center: string,
  stem?: { to: [number, number]; color: string },
): void {
  if (stem) {
    p.stroke(stem.color, 0.016, () => {
      p.ctx.moveTo(stem.to[0], stem.to[1]);
      p.ctx.quadraticCurveTo(x + (stem.to[0] - x) * 0.2 + 0.03, (y + stem.to[1]) / 2, x, y);
    });
    p.fill(stem.color, () => p.ellipse((x + stem.to[0]) / 2 + 0.04, y * 0.45 + stem.to[1] * 0.55, 0.05, 0.018, 0.6));
  }
  p.fill(color, () => {
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU;
      p.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.45, r * 0.24, a);
    }
  });
  p.fill(center, () => p.circle(x, y, r * 0.34));
}

/** A round, ruffled flower head (a peony), in two tones. */
function peony(p: Pen, x: number, y: number, r: number, light: string, deep: string, stem: string): void {
  p.stroke(stem, 0.018, () => {
    p.ctx.moveTo(x * 0.3, 0);
    p.ctx.quadraticCurveTo(x * 0.8, y * 0.5, x, y);
  });
  p.fill(deep, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      p.circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42);
    }
  });
  p.fill(light, () => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.4;
      p.circle(x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, r * 0.34);
    }
  });
  p.fill(deep, () => p.circle(x, y, r * 0.2));
}

function leaf(p: Pen, x: number, y: number, len: number, angle: number, width: number, color: string): void {
  const c = p.ctx;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const nx = -dy * width;
  const ny = dx * width;
  p.fill(color, () => {
    c.moveTo(x, y);
    c.quadraticCurveTo(x + dx * len * 0.5 + nx, y + dy * len * 0.5 + ny, x + dx * len, y + dy * len);
    c.quadraticCurveTo(x + dx * len * 0.5 - nx, y + dy * len * 0.5 - ny, x, y);
  });
}

function pine(p: Pen, x: number, w: number, h: number, color: string, snow?: string, tiers = 3): void {
  p.fill('#5b3f30', () => p.rrect(x - w * 0.07, 0, w * 0.14, h * 0.2, 0.004));
  for (let i = 0; i < tiers; i++) {
    const bottom = h * 0.14 + (i * h * 0.78) / tiers;
    const top = bottom + h * 0.42;
    const half = (w / 2) * (1 - i / (tiers + 0.6));
    p.fill(color, () => p.poly([x - half, bottom, x, Math.min(top, h), x + half, bottom]));
    if (snow) {
      p.fill(snow, () => {
        const t = Math.min(top, h);
        p.poly([x - half * 0.32, t - (t - bottom) * 0.32, x, t, x + half * 0.32, t - (t - bottom) * 0.32]);
      });
    }
  }
}

function house(p: Pen, x: number, w: number, h: number, wall: string, roof: string, light: string): void {
  p.fill(wall, () => p.rrect(x - w / 2, 0, w, h, 0.004));
  p.fill(roof, () => p.poly([x - w * 0.62, h, x, h + w * 0.5, x + w * 0.62, h]));
  p.fill(light, () => {
    p.rrect(x - w * 0.3, h * 0.45, w * 0.22, w * 0.22, 0.004);
    p.rrect(x + w * 0.08, h * 0.45, w * 0.22, w * 0.22, 0.004);
  });
}

function paperPlane(p: Pen, x: number, y: number, s: number, angle: number, light: string, shade: string): void {
  const r = (px: number, py: number): [number, number] => [
    x + (px * Math.cos(angle) - py * Math.sin(angle)) * s,
    y + (px * Math.sin(angle) + py * Math.cos(angle)) * s,
  ];
  const nose = r(1, 0.1);
  const tail = r(-0.7, 0);
  const wingTop = r(-0.85, 0.55);
  const wingLow = r(-0.55, -0.38);
  const keel = r(-0.35, -0.08);
  p.fill(shade, () => p.poly([...nose, ...wingLow, ...keel]));
  p.fill(light, () => p.poly([...nose, ...wingTop, ...tail]));
  p.fill(light, () => p.poly([...nose, ...tail, ...keel]));
}

function cake(p: Pen, x: number, base: number, s: number): void {
  // The stand.
  p.fill('#f6efe4', () => {
    p.poly([x - 0.05 * s, base, x + 0.05 * s, base, x + 0.03 * s, base + 0.06 * s, x - 0.03 * s, base + 0.06 * s]);
    p.rrect(x - 0.27 * s, base + 0.06 * s, 0.54 * s, 0.022 * s, 0.01 * s);
  });
  const tiers: [number, number, string, string][] = [
    [0.46, 0.13, '#ff8fab', '#fff3e6'],
    [0.35, 0.115, '#8fd3c7', '#fff3e6'],
    [0.24, 0.1, '#ffd6a5', '#fff3e6'],
  ];
  let y = base + 0.082 * s;
  for (const [w, h, color, icing] of tiers) {
    p.fill(color, () => p.rrect(x - (w * s) / 2, y, w * s, h * s, 0.018 * s));
    // Icing along the top, dripping.
    p.fill(icing, () => {
      const c = p.ctx;
      const left = x - (w * s) / 2;
      c.moveTo(left, y + h * s);
      const drips = Math.round(w * 22);
      for (let i = 0; i <= drips; i++) {
        const dx = left + (i / drips) * w * s;
        const depth = (i % 2 ? 0.035 : 0.018) * s;
        c.lineTo(dx, y + h * s - depth);
      }
      c.lineTo(left + w * s, y + h * s + 0.012 * s);
      c.lineTo(left, y + h * s + 0.012 * s);
      c.closePath();
    });
    p.fill('rgba(255,255,255,0.5)', () => {
      for (let i = 0; i < Math.round(w * 14); i++) p.circle(x - (w * s) / 2 + ((i + 0.5) / Math.round(w * 14)) * w * s, y + h * s * 0.35, 0.008 * s);
    });
    y += h * s + 0.006 * s;
  }
  // Candles and flames.
  for (let i = 0; i < 5; i++) {
    const cx = x + (i - 2) * 0.042 * s;
    p.fill(i % 2 ? '#7ec4ff' : '#ff6b8b', () => p.rrect(cx - 0.008 * s, y, 0.016 * s, 0.07 * s, 0.004 * s));
    p.fill('#ffb703', () => {
      const c = p.ctx;
      const fy = y + 0.075 * s;
      c.moveTo(cx, fy);
      c.quadraticCurveTo(cx + 0.022 * s, fy + 0.02 * s, cx, fy + 0.05 * s);
      c.quadraticCurveTo(cx - 0.022 * s, fy + 0.02 * s, cx, fy);
    });
    p.fill('#fff2a8', () => p.ellipse(cx, y + 0.087 * s, 0.006 * s, 0.012 * s));
  }
}

function gift(p: Pen, x: number, w: number, h: number, color: string, ribbon: string): void {
  p.fill(color, () => p.rrect(x - w / 2, 0, w, h, 0.006));
  p.fill(ribbon, () => {
    p.ctx.rect(x - w * 0.08, 0, w * 0.16, h);
    p.ctx.rect(x - w / 2, h * 0.55, w, h * 0.14);
    p.ellipse(x - w * 0.16, h + w * 0.08, w * 0.17, w * 0.09, 0.5);
    p.ellipse(x + w * 0.16, h + w * 0.08, w * 0.17, w * 0.09, -0.5);
  });
}

function palm(p: Pen, x: number, top: [number, number], trunk: string, fronds: string, light: string): void {
  const c = p.ctx;
  // A curved, segmented trunk.
  const steps = 9;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const at = (t: number): [number, number] => [x + (top[0] - x) * t * t, top[1] * t];
    const [ax, ay] = at(t0);
    const [bx, by] = at(t1);
    const w0 = 0.032 * (1 - t0 * 0.45);
    p.fill(i % 2 ? trunk : '#7a4c31', () => p.poly([ax - w0, ay, ax + w0, ay, bx + w0 * 0.92, by + 0.004, bx - w0 * 0.92, by + 0.004]));
  }
  const fronds5: [number, number, string][] = [
    [2.75, 0.26, fronds],
    [2.2, 0.24, light],
    [1.45, 0.25, fronds],
    [0.6, 0.27, light],
    [0.05, 0.24, fronds],
    [-0.35, 0.18, light],
  ];
  for (const [a, len, color] of fronds5) {
    leaf(p, top[0], top[1], len * 0.82, a, 0.045, color);
  }
  c.beginPath();
  p.fill('#6b4226', () => {
    p.circle(top[0] - 0.02, top[1] - 0.025, 0.02);
    p.circle(top[0] + 0.022, top[1] - 0.03, 0.02);
  });
}

function sailboat(p: Pen, x: number, y: number, s: number): void {
  p.fill('#c4573d', () => p.poly([x - 0.16 * s, y + 0.05 * s, x + 0.17 * s, y + 0.05 * s, x + 0.11 * s, y, x - 0.11 * s, y]));
  p.fill('#5d4037', () => p.rrect(x - 0.004 * s, y + 0.05 * s, 0.008 * s, 0.3 * s, 0.002));
  p.fill('#fff6e6', () => p.poly([x + 0.012 * s, y + 0.07 * s, x + 0.012 * s, y + 0.34 * s, x + 0.15 * s, y + 0.07 * s]));
  p.fill('#ffd9b8', () => p.poly([x - 0.012 * s, y + 0.08 * s, x - 0.012 * s, y + 0.28 * s, x - 0.11 * s, y + 0.08 * s]));
}

function burst(p: Pen, x: number, y: number, r: number, color: string, rays = 12): void {
  p.stroke(color, 0.011, () => {
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU;
      p.ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3);
      p.ctx.lineTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85);
    }
  });
  p.fill(color, () => {
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU;
      p.circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.012);
    }
  });
}

function trophy(p: Pen, x: number, base: number, s: number, gold: string, light: string): void {
  p.fill('#5a3d8a', () => p.rrect(x - 0.08 * s, base, 0.16 * s, 0.04 * s, 0.006));
  p.fill(gold, () => {
    p.rrect(x - 0.05 * s, base + 0.04 * s, 0.1 * s, 0.018 * s, 0.004);
    p.poly([x - 0.016 * s, base + 0.058 * s, x + 0.016 * s, base + 0.058 * s, x + 0.01 * s, base + 0.12 * s, x - 0.01 * s, base + 0.12 * s]);
    const c = p.ctx;
    const top = base + 0.25 * s;
    c.moveTo(x - 0.1 * s, top);
    c.lineTo(x + 0.1 * s, top);
    c.quadraticCurveTo(x + 0.1 * s, base + 0.12 * s, x, base + 0.115 * s);
    c.quadraticCurveTo(x - 0.1 * s, base + 0.12 * s, x - 0.1 * s, top);
    c.closePath();
  });
  p.stroke(gold, 0.016 * s, () => {
    p.ctx.moveTo(x - 0.095 * s, base + 0.23 * s);
    p.ctx.bezierCurveTo(x - 0.17 * s, base + 0.23 * s, x - 0.15 * s, base + 0.15 * s, x - 0.06 * s, base + 0.15 * s);
    p.ctx.moveTo(x + 0.095 * s, base + 0.23 * s);
    p.ctx.bezierCurveTo(x + 0.17 * s, base + 0.23 * s, x + 0.15 * s, base + 0.15 * s, x + 0.06 * s, base + 0.15 * s);
  });
  p.fill(light, () => star(p, x, base + 0.19 * s, 0.035 * s));
}

function pram(p: Pen, x: number, s: number, body: string, hood: string, wheel: string): void {
  const c = p.ctx;
  const y = 0.07 * s;
  p.stroke('#6b5b7a', 0.012 * s, () => {
    c.moveTo(x + 0.17 * s, y + 0.08 * s);
    c.lineTo(x + 0.26 * s, y + 0.2 * s);
    c.lineTo(x + 0.31 * s, y + 0.2 * s);
    c.moveTo(x - 0.12 * s, y);
    c.lineTo(x - 0.12 * s, 0.03 * s);
    c.moveTo(x + 0.12 * s, y);
    c.lineTo(x + 0.12 * s, 0.03 * s);
  });
  p.fill(body, () => {
    c.moveTo(x - 0.2 * s, y + 0.1 * s);
    c.lineTo(x + 0.2 * s, y + 0.1 * s);
    c.quadraticCurveTo(x + 0.2 * s, y, x + 0.08 * s, y);
    c.lineTo(x - 0.08 * s, y);
    c.quadraticCurveTo(x - 0.2 * s, y, x - 0.2 * s, y + 0.1 * s);
    c.closePath();
  });
  p.fill(hood, () => {
    c.moveTo(x - 0.2 * s, y + 0.1 * s);
    c.arc(x - 0.02 * s, y + 0.1 * s, 0.18 * s, Math.PI, Math.PI / 2, true);
    c.lineTo(x - 0.02 * s, y + 0.1 * s);
    c.closePath();
  });
  p.fill(wheel, () => {
    p.circle(x - 0.12 * s, 0.035 * s, 0.035 * s);
    p.circle(x + 0.12 * s, 0.035 * s, 0.035 * s);
  });
  p.fill('#ffffff', () => {
    p.circle(x - 0.12 * s, 0.035 * s, 0.012 * s);
    p.circle(x + 0.12 * s, 0.035 * s, 0.012 * s);
  });
}

function envelope(p: Pen, x: number, w: number, h: number, paper: string, flap: string, seal: string): void {
  const c = p.ctx;
  p.fill(paper, () => p.rrect(x - w / 2, 0, w, h, 0.008));
  p.fill(flap, () => p.poly([x - w / 2, h, x, h * 0.42, x + w / 2, h]));
  p.stroke('rgba(0,0,0,0.12)', 0.004, () => {
    c.moveTo(x - w / 2, 0.004);
    c.lineTo(x - w * 0.1, h * 0.5);
    c.moveTo(x + w / 2, 0.004);
    c.lineTo(x + w * 0.1, h * 0.5);
  });
  p.fill(seal, () => heart(p, x, h * 0.42 + 0.01, w * 0.09));
}

function scatter(p: Pen, n: number, area: [number, number, number, number], draw: (x: number, y: number, i: number) => void): void {
  const [x0, x1, y0, y1] = area;
  for (let i = 0; i < n; i++) draw(x0 + p.rand() * (x1 - x0), y0 + p.rand() * (y1 - y0), i);
}

// ---- The scenes ----

/** Where each of the four layers is glued to the floor, measured from the fold towards the front edge. */
export const LAYER_Z = [0.12, 0.3, 0.5, 0.76];

export interface LayerArt {
  /** Its height when it stands. A layer must fit inside the closed card: LAYER_Z + h ≤ CARD.d. */
  h: number;
  draw: (p: Pen) => void;
}

export interface SceneArt {
  /** The sky inside the card, behind everything, without the title (drawn later). */
  sky: (p: Pen, gradient: CanvasGradient) => void;
  /** Where on the sky the title goes: its centre's height and its widest line. */
  title: { y: number; width: number; color: string; shadow: string };
  /** The floor of the card, in front of the layers. */
  ground: (p: Pen) => void;
  layers: LayerArt[];
  /** The picture on the cover. */
  motif: (p: Pen, x: number, y: number, s: number, light: string, deep: string) => void;
  /** The paper confetti's colours, or snow. */
  confetti: string[];
  snow?: boolean;
}

const SCENES: Record<(typeof OCCASIONS)[number]['id'], SceneArt> = {
  farewell: {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      sun(p, 0.6, 0.62, 0.06, '#fff1bd', '#ffd36e');
      cloud(p, -0.6, 0.6, 0.1, '#ffffff');
      cloud(p, 0.36, 0.66, 0.07, '#f4fbff');
      p.stroke('#4d6f86', 0.007, () => {
        for (const [bx, by, bs] of [[-0.3, 0.64, 1], [-0.22, 0.68, 0.75], [0.12, 0.62, 0.6]]) {
          p.ctx.moveTo(bx - 0.03 * bs, by + 0.014 * bs);
          p.ctx.quadraticCurveTo(bx - 0.012 * bs, by + 0.016 * bs, bx, by);
          p.ctx.quadraticCurveTo(bx + 0.012 * bs, by + 0.016 * bs, bx + 0.03 * bs, by + 0.014 * bs);
        }
      });
    },
    title: { y: 0.86, width: 1.12, color: '#123a5c', shadow: 'rgba(255,255,255,0.6)' },
    ground: (p) => {
      p.fill('#5c9a77', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('#6fae88', () => scatter(p, 60, [-0.78, 0.78, 0.02, 0.6], (x, y) => p.ellipse(x, y, 0.02, 0.006)));
    },
    layers: [
      {
        h: 0.6,
        draw: (p) => {
          const peaks = [-0.82, 0.3, -0.62, 0.5, -0.47, 0.37, -0.28, 0.57, -0.08, 0.4, 0.12, 0.53, 0.32, 0.35, 0.5, 0.5, 0.68, 0.33, 0.82, 0.42];
          p.fill('#8cb6cb', () => p.poly([-0.82, 0, ...peaks, 0.82, 0]));
          p.fill('#f6f2e8', () => {
            for (let i = 2; i < peaks.length - 2; i += 2) {
              const [x, y] = [peaks[i], peaks[i + 1]];
              if (y < 0.45) continue;
              const [lx, ly] = [peaks[i - 2], peaks[i - 1]];
              const [rx, ry] = [peaks[i + 2], peaks[i + 3]];
              const t = 0.26;
              p.poly([x + (lx - x) * t, y + (ly - y) * t, x, y, x + (rx - x) * t, y + (ry - y) * t, x + 0.02, y - 0.05, x - 0.02, y - 0.04]);
            }
          });
          p.fill('#a5c9d8', () => p.band(0.16, [[5, 1, 0.03], [11, 2, 0.012]]));
        },
      },
      {
        h: 0.42,
        draw: (p) => {
          p.fill('#77b892', () => p.band(0.24, [[3.2, 1, 0.05], [7, 0.3, 0.025]]));
          // A road winding to the horizon.
          p.fill('#f4e3bd', () => {
            const c = p.ctx;
            c.moveTo(-0.2, 0);
            c.bezierCurveTo(-0.05, 0.08, 0.32, 0.1, 0.2, 0.2);
            c.lineTo(0.224, 0.215);
            c.bezierCurveTo(0.38, 0.12, 0.12, 0.06, 0.12, 0);
            c.closePath();
          });
          p.ctx.save();
          p.ctx.translate(0, 0.17);
          house(p, -0.64, 0.09, 0.07, '#fff3e0', '#e07a5f', '#ffd76a');
          house(p, -0.53, 0.07, 0.09, '#ffe1c2', '#c8553d', '#ffd76a');
          p.ctx.restore();
          p.fill('#5fa37f', () => {
            for (const x of [-0.36, 0.52, 0.66]) {
              p.circle(x, 0.24 + 0.05 * Math.sin(3.2 * x + 1), 0.045);
              p.ctx.rect(x - 0.008, 0.12, 0.016, 0.12);
            }
          });
        },
      },
      {
        h: 0.44,
        draw: (p) => {
          p.fill('#4f9370', () => p.band(0.07, [[4, 2, 0.025]], -0.82, -0.05));
          // The trail: a ribbon from the hill that loops up to the plane.
          p.stroke('#ffffff', 0.012, () => {
            const c = p.ctx;
            c.moveTo(-0.42, 0.06);
            c.bezierCurveTo(-0.38, 0.32, -0.05, 0.36, -0.08, 0.22);
            c.bezierCurveTo(-0.11, 0.08, -0.3, 0.2, -0.1, 0.3);
            c.bezierCurveTo(0.02, 0.36, 0.12, 0.33, 0.2, 0.34);
          });
          paperPlane(p, 0.3, 0.355, 0.14, 0.18, '#ffffff', '#d3e1ee');
        },
      },
      {
        h: 0.22,
        draw: (p) => {
          // A signpost on the right.
          p.fill('#a8714d', () => p.rrect(0.5, 0.02, 0.022, 0.18, 0.004));
          p.fill('#e9a96f', () => p.poly([0.4, 0.15, 0.62, 0.15, 0.66, 0.175, 0.62, 0.2, 0.4, 0.2]));
          p.fill('#3f7f62', () => p.bumps(0.06, [0.035, 0.07]));
          p.fill('#ffb4a2', () => scatter(p, 9, [-0.75, 0.75, 0.03, 0.09], (x, y) => p.circle(x, y, 0.012)));
          p.fill('#fff1a8', () => scatter(p, 7, [-0.75, 0.75, 0.03, 0.09], (x, y) => p.circle(x, y, 0.01)));
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.stroke(light, 0.012 * s, () => {
        p.ctx.moveTo(x - 0.4 * s, y - 0.25 * s);
        p.ctx.bezierCurveTo(x - 0.2 * s, y + 0.1 * s, x - 0.5 * s, y + 0.15 * s, x - 0.1 * s, y);
      });
      paperPlane(p, x + 0.08 * s, y + 0.02 * s, 0.3 * s, 0.25, light, deep);
    },
    confetti: ['#ffffff', '#ffd36e', '#7cc8f2', '#ff9f8a', '#9fe0b8'],
  },

  birthday: {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,255,255,0.55)', () => scatter(p, 26, [-0.78, 0.78, 0.45, 1.06], (x, y) => p.circle(x, y, 0.008 + p.rand() * 0.008)));
      // Bunting across the top.
      const flags = ['#ff6b8b', '#ffd166', '#4ecdc4', '#a78bfa'];
      p.stroke('#b0705a', 0.005, () => {
        p.ctx.moveTo(-0.8, 1.06);
        p.ctx.quadraticCurveTo(0, 0.94, 0.8, 1.06);
      });
      for (let i = 0; i < 15; i++) {
        const t = (i + 0.5) / 15;
        const x = -0.8 + t * 1.6;
        const y = (1 - t) * (1 - t) * 1.06 + 2 * (1 - t) * t * 0.94 + t * t * 1.06;
        p.fill(flags[i % 4], () => p.poly([x - 0.04, y, x + 0.04, y, x, y - 0.075]));
      }
    },
    title: { y: 0.78, width: 1.12, color: '#6a2a12', shadow: 'rgba(255,255,255,0.6)' },
    ground: (p) => {
      p.fill('#ffb59e', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,255,255,0.55)', () => {
        for (let x = -0.76; x < 0.8; x += 0.08) for (let y = 0.03; y < 1.1; y += 0.08) p.circle(x + ((Math.round(y * 12.5) % 2) * 0.04), y, 0.012);
      });
    },
    layers: [
      {
        h: 0.66,
        draw: (p) => {
          const left: [number, number, number, string][] = [
            [-0.62, 0.5, 0.075, '#ff6b8b'],
            [-0.48, 0.58, 0.07, '#ffd166'],
            [-0.7, 0.36, 0.065, '#4ecdc4'],
            [-0.52, 0.42, 0.06, '#a78bfa'],
          ];
          const right: [number, number, number, string][] = [
            [0.54, 0.56, 0.075, '#4ecdc4'],
            [0.68, 0.46, 0.07, '#ff6b8b'],
            [0.5, 0.4, 0.06, '#ffd166'],
            [0.68, 0.32, 0.055, '#a78bfa'],
          ];
          for (const [x, y, r, color] of left) balloon(p, x, y, r, color, [-0.58, 0], '#b0705a');
          for (const [x, y, r, color] of right) balloon(p, x, y, r, color, [0.6, 0], '#b0705a');
          p.fill('#e7926f', () => p.rrect(-0.62, 0, 0.08, 0.03, 0.01));
          p.fill('#e7926f', () => p.rrect(0.56, 0, 0.08, 0.03, 0.01));
        },
      },
      {
        h: 0.3,
        draw: (p) => {
          gift(p, -0.42, 0.17, 0.14, '#4ecdc4', '#ffd166');
          gift(p, -0.27, 0.1, 0.09, '#a78bfa', '#ffffff');
          gift(p, 0.4, 0.14, 0.2, '#ff6b8b', '#fff3d6');
          gift(p, 0.25, 0.1, 0.08, '#ffd166', '#ff6b8b');
        },
      },
      {
        h: 0.6,
        draw: (p) => cake(p, 0, 0, 1.08),
      },
      {
        h: 0.2,
        draw: (p) => {
          const colors = ['#ff9fc6', '#ffd166', '#8fd3c7'];
          let x = -0.84;
          let i = 0;
          while (x < 0.84) {
            const r = 0.05;
            p.fill(colors[i % 3], () => {
              p.ctx.moveTo(x, 0);
              p.ctx.lineTo(x, 0.05);
              p.ctx.arc(x + r, 0.05, r, Math.PI, 0, true);
              p.ctx.lineTo(x + 2 * r, 0);
              p.ctx.closePath();
            });
            x += 2 * r;
            i += 1;
          }
          p.fill('rgba(255,255,255,0.7)', () => scatter(p, 22, [-0.8, 0.8, 0.015, 0.07], (cx, cy) => p.circle(cx, cy, 0.006)));
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.fill(deep, () => p.rrect(x - 0.28 * s, y - 0.2 * s, 0.56 * s, 0.18 * s, 0.03 * s));
      p.fill(light, () => p.rrect(x - 0.2 * s, y - 0.02 * s, 0.4 * s, 0.15 * s, 0.03 * s));
      p.fill(deep, () => {
        for (let i = -1; i <= 1; i++) p.rrect(x + i * 0.1 * s - 0.012 * s, y + 0.13 * s, 0.024 * s, 0.1 * s, 0.006 * s);
      });
      p.fill(light, () => {
        for (let i = -1; i <= 1; i++) p.ellipse(x + i * 0.1 * s, y + 0.27 * s, 0.018 * s, 0.032 * s);
      });
    },
    confetti: ['#ff6b8b', '#ffd166', '#4ecdc4', '#a78bfa', '#ffffff'],
  },

  retirement: {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('#ffe7a8', () => p.circle(0.34, 0.42, 0.21));
      p.fill('#fff3c9', () => p.circle(0.34, 0.42, 0.16));
      p.fill('rgba(255,236,214,0.8)', () => {
        p.rrect(-0.72, 0.6, 0.42, 0.03, 0.015);
        p.rrect(-0.6, 0.66, 0.3, 0.024, 0.012);
        p.rrect(0.5, 0.68, 0.26, 0.024, 0.012);
      });
      p.stroke('#8a4b5a', 0.008, () => {
        for (const [bx, by, bs] of [[-0.36, 0.56, 1], [-0.28, 0.6, 0.8], [0.62, 0.56, 0.7]]) {
          p.ctx.moveTo(bx - 0.03 * bs, by + 0.012 * bs);
          p.ctx.quadraticCurveTo(bx - 0.012 * bs, by + 0.016 * bs, bx, by);
          p.ctx.quadraticCurveTo(bx + 0.012 * bs, by + 0.016 * bs, bx + 0.03 * bs, by + 0.012 * bs);
        }
      });
    },
    title: { y: 0.88, width: 1.16, color: '#5a1e2a', shadow: 'rgba(255,240,220,0.7)' },
    ground: (p) => {
      p.fill('#f0d29a', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(170,120,60,0.25)', () => scatter(p, 160, [-0.8, 0.8, 0, 1.1], (x, y) => p.circle(x, y, 0.004)));
    },
    layers: [
      {
        h: 0.42,
        draw: (p) => {
          p.fill('#3f9aa0', () => p.band(0.34, [[24, 0, 0.006]]));
          p.stroke('#86d3cb', 0.007, () => {
            for (let row = 0; row < 4; row++) {
              const y = 0.28 - row * 0.07;
              for (let x = -0.75 + (row % 2) * 0.1; x < 0.75; x += 0.2) {
                p.ctx.moveTo(x, y);
                p.ctx.quadraticCurveTo(x + 0.04, y + 0.02, x + 0.08, y);
              }
            }
          });
        },
      },
      {
        h: 0.46,
        draw: (p) => {
          sailboat(p, -0.36, 0.12, 1.05);
          p.fill('#2f868c', () => p.band(0.14, [[20, 1, 0.012], [7, 0.4, 0.01]]));
        },
      },
      {
        h: 0.6,
        draw: (p) => {
          p.fill('#efc98a', () => {
            p.ctx.moveTo(0.05, 0);
            p.ctx.quadraticCurveTo(0.35, 0.2, 0.84, 0.12);
            p.ctx.lineTo(0.84, 0);
            p.ctx.closePath();
          });
          palm(p, 0.52, [0.36, 0.36], '#8b5a3c', '#2e8b67', '#43a87b');
        },
      },
      {
        h: 0.2,
        draw: (p) => {
          p.fill('#f4d7a2', () => p.band(0.07, [[4, 0.5, 0.025], [9, 2, 0.01]]));
          p.fill('#ff9a76', () => {
            star(p, -0.5, 0.05, 0.035, 0.42, 5, 0.3);
            star(p, 0.6, 0.04, 0.026, 0.42, 5, -0.2);
          });
          p.fill('#fff2e0', () => {
            p.ellipse(-0.2, 0.04, 0.025, 0.018);
            p.ellipse(0.25, 0.05, 0.02, 0.014);
          });
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.fill(light, () => p.circle(x + 0.1 * s, y + 0.06 * s, 0.17 * s));
      p.fill(deep, () => p.rrect(x - 0.4 * s, y - 0.22 * s, 0.8 * s, 0.1 * s, 0.05 * s));
      palm(p, x - 0.12 * s, [x - 0.2 * s, y + 0.14 * s], deep, deep, deep);
    },
    confetti: ['#ffe7a8', '#ff9d8c', '#3f9aa0', '#ffffff', '#43a87b'],
  },

  'get-well': {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      sun(p, 0.62, 0.56, 0.07, '#ffe88a', '#ffd23f', 12);
      cloud(p, -0.62, 0.62, 0.09, '#ffffff');
    },
    title: { y: 0.86, width: 1.14, color: '#7a4510', shadow: 'rgba(255,255,255,0.65)' },
    ground: (p) => {
      p.fill('#7cc56b', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('#93d47f', () => scatter(p, 70, [-0.78, 0.78, 0.02, 0.7], (x, y) => p.ellipse(x, y, 0.016, 0.005)));
    },
    layers: [
      {
        h: 0.6,
        draw: (p) => {
          const bands = ['#ff8a8a', '#ffc46b', '#fff07a', '#8fe3a0', '#8ec5ff'];
          bands.forEach((color, i) => {
            const r = 0.54 - i * 0.04;
            p.fill(color, () => {
              p.ctx.moveTo(-r, 0);
              p.ctx.arc(0, 0, r, Math.PI, 0, true);
              p.ctx.lineTo(r - 0.04, 0);
              p.ctx.arc(0, 0, r - 0.04, 0, Math.PI, false);
              p.ctx.closePath();
            });
          });
          cloud(p, -0.46, 0.05, 0.12, '#ffffff');
          cloud(p, 0.46, 0.05, 0.12, '#ffffff');
        },
      },
      {
        h: 0.3,
        draw: (p) => p.fill('#a6dc8f', () => p.band(0.15, [[4, 0.3, 0.04], [9, 1.2, 0.015]])),
      },
      {
        h: 0.5,
        draw: (p) => {
          const stem = '#4f9d55';
          flower(p, -0.5, 0.42, 0.075, 14, '#ffc93c', '#7a4a24', { to: [-0.46, 0], color: stem });
          flower(p, 0.52, 0.34, 0.068, 14, '#ffc93c', '#7a4a24', { to: [0.5, 0], color: stem });
          flower(p, 0.3, 0.24, 0.055, 12, '#ffb02e', '#7a4a24', { to: [0.32, 0], color: stem });
          flower(p, -0.28, 0.2, 0.05, 12, '#ffb02e', '#7a4a24', { to: [-0.3, 0], color: stem });
          p.fill('rgba(122,74,36,0.5)', () => {
            for (const [x, y, r] of [[-0.5, 0.42, 0.075], [0.52, 0.34, 0.068]]) {
              for (let i = 0; i < 7; i++) p.circle(x + Math.cos(i) * r * 0.16, y + Math.sin(i * 1.7) * r * 0.16, 0.004);
            }
          });
        },
      },
      {
        h: 0.16,
        draw: (p) => {
          p.fill('#6cbf6a', () => {
            p.ctx.moveTo(-0.84, 0);
            for (let x = -0.84; x < 0.84; x += 0.03) {
              p.ctx.lineTo(x + 0.008, 0.04 + p.rand() * 0.05);
              p.ctx.lineTo(x + 0.03, 0.03);
            }
            p.ctx.lineTo(0.84, 0);
            p.ctx.closePath();
          });
          scatter(p, 9, [-0.75, 0.75, 0.04, 0.08], (x, y, i) => flower(p, x, y, 0.022, 6, i % 2 ? '#ffffff' : '#ff8fab', '#ffd23f'));
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.stroke(deep, 0.025 * s, () => {
        p.ctx.moveTo(x, y - 0.3 * s);
        p.ctx.lineTo(x, y);
      });
      leaf(p, x, y - 0.2 * s, 0.16 * s, 0.5, 0.05 * s, deep);
      flower(p, x, y + 0.05 * s, 0.2 * s, 14, light, deep);
    },
    confetti: ['#ffd23f', '#ff8a8a', '#8ec5ff', '#8fe3a0', '#ffffff'],
  },

  'thank-you': {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,143,171,0.5)', () => scatter(p, 14, [-0.76, 0.76, 0.5, 1.05], (x, y) => heart(p, x, y, 0.016 + p.rand() * 0.01)));
    },
    title: { y: 0.86, width: 1.14, color: '#6b1d36', shadow: 'rgba(255,255,255,0.65)' },
    ground: (p) => {
      p.fill('#f6c2cf', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,255,255,0.45)', () => scatter(p, 50, [-0.78, 0.78, 0.02, 1.08], (x, y) => heart(p, x, y, 0.01)));
    },
    layers: [
      {
        h: 0.64,
        draw: (p) => {
          const leaves: [number, number, string][] = [
            [0.35, 0.52, '#7fb48d'],
            [0.75, 0.6, '#9cc9a3'],
            [1.15, 0.62, '#7fb48d'],
            [1.57, 0.6, '#9cc9a3'],
            [1.99, 0.62, '#7fb48d'],
            [2.39, 0.6, '#9cc9a3'],
            [2.79, 0.52, '#7fb48d'],
          ];
          for (const [a, len, color] of leaves) leaf(p, 0, 0, len, a, 0.07, color);
        },
      },
      {
        h: 0.66,
        draw: (p) => {
          peony(p, -0.3, 0.38, 0.13, '#ffd0dc', '#ff8fab', '#6aa77c');
          peony(p, 0.32, 0.42, 0.14, '#ffe1e8', '#ffa9bf', '#6aa77c');
          peony(p, 0.02, 0.5, 0.12, '#ffe0b8', '#f6a5c0', '#6aa77c');
        },
      },
      {
        h: 0.4,
        draw: (p) => {
          const stem = { color: '#5c9c6e' };
          flower(p, -0.16, 0.3, 0.06, 10, '#ffffff', '#ffd166', { to: [-0.04, 0], ...stem });
          flower(p, 0.18, 0.33, 0.065, 10, '#ffffff', '#ffd166', { to: [0.04, 0], ...stem });
          flower(p, -0.42, 0.24, 0.055, 6, '#c3a6ff', '#7d5bd6', { to: [-0.08, 0], ...stem });
          flower(p, 0.44, 0.26, 0.055, 6, '#ff6f91', '#ffd166', { to: [0.08, 0], ...stem });
          leaf(p, -0.06, 0.05, 0.22, 2.4, 0.04, '#7fb48d');
          leaf(p, 0.06, 0.05, 0.22, 0.75, 0.04, '#7fb48d');
        },
      },
      {
        h: 0.26,
        draw: (p) => {
          // Kraft paper wrapped around the stems, and a bow.
          p.fill('#e6bf94', () => p.poly([-0.26, 0.24, 0.26, 0.24, 0.07, 0, -0.07, 0]));
          p.fill('#d7a877', () => p.poly([-0.02, 0.24, 0.26, 0.24, 0.07, 0, 0.0, 0]));
          p.fill('#e85d75', () => {
            p.ellipse(-0.07, 0.1, 0.07, 0.035, 0.4);
            p.ellipse(0.07, 0.1, 0.07, 0.035, -0.4);
            p.poly([-0.015, 0.1, -0.06, 0.0, -0.035, 0.0, 0.0, 0.08]);
            p.poly([0.015, 0.1, 0.06, 0.0, 0.035, 0.0, 0.0, 0.08]);
          });
          p.fill('#c8435b', () => p.circle(0, 0.1, 0.022));
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      peony(p, x, y, 0.22 * s, light, deep, deep);
    },
    confetti: ['#ff8fab', '#ffd166', '#ffffff', '#c3a6ff', '#9cc9a3'],
    // Hearts, not squares, would be nice; squares of paper read well enough.
  },

  'new-baby': {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('#fff4c2', () => scatter(p, 34, [-0.78, 0.78, 0.4, 1.08], (x, y) => star(p, x, y, 0.008 + p.rand() * 0.012)));
      moon(p, 0.6, 0.6, 0.075, '#fff1b0', sky);
    },
    title: { y: 0.86, width: 1.14, color: '#fff6dc', shadow: 'rgba(20,30,70,0.6)' },
    ground: (p) => {
      p.fill('#dfe6ff', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,255,255,0.8)', () => scatter(p, 36, [-0.78, 0.78, 0.02, 1.08], (x, y) => star(p, x, y, 0.014)));
    },
    layers: [
      {
        h: 0.6,
        draw: (p) => {
          p.fill('#b8b5ec', () => p.bumps(0.36, [0.08, 0.14]));
          p.fill('#d3d1f7', () => p.bumps(0.22, [0.06, 0.11]));
          // Stars hanging on threads, like a mobile.
          for (const [x, y, r] of [[-0.46, 0.52, 0.035], [-0.2, 0.56, 0.026], [0.22, 0.54, 0.03]] as [number, number, number][]) {
            p.stroke('#fff4c2', 0.004, () => {
              p.ctx.moveTo(x, y - r);
              p.ctx.lineTo(x, 0.3);
            });
            p.fill('#ffe58a', () => star(p, x, y, r));
          }
        },
      },
      {
        h: 0.44,
        draw: (p) => {
          p.fill('#9fd6c4', () => p.band(0.14, [[3.5, 0.5, 0.04]]));
          p.ctx.save();
          p.ctx.translate(0, 0.12);
          house(p, 0.42, 0.18, 0.12, '#fff0c4', '#ff9e9e', '#ffd76a');
          p.ctx.restore();
          p.fill('#6dbb99', () => {
            for (const [x, r] of [[-0.5, 0.07], [-0.36, 0.05], [0.62, 0.05]] as [number, number][]) {
              p.circle(x, 0.2 + r, r);
              p.ctx.rect(x - 0.008, 0.06, 0.016, 0.16);
            }
          });
        },
      },
      {
        h: 0.42,
        draw: (p) => {
          p.fill('#f1f2ff', () => p.bumps(0.1, [0.05, 0.08]));
          pram(p, -0.12, 1.25, '#ffc9d9', '#9ad1e8', '#6b5b7a');
        },
      },
      {
        h: 0.18,
        draw: (p) => p.fill('#ffffff', () => p.bumps(0.05, [0.035, 0.06])),
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.fill(light, () => p.circle(x - 0.04 * s, y + 0.02 * s, 0.2 * s));
      p.fill(deep, () => p.circle(x + 0.06 * s, y + 0.08 * s, 0.17 * s));
      p.fill(light, () => star(p, x + 0.2 * s, y - 0.14 * s, 0.07 * s));
    },
    confetti: ['#fff4c2', '#ffffff', '#c4c2ef', '#ffb3c6', '#a8d8c8'],
  },

  holidays: {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('#ffffff', () => scatter(p, 50, [-0.78, 0.78, 0.4, 1.08], (x, y) => p.circle(x, y, 0.003 + p.rand() * 0.006)));
      p.fill('#fff3c4', () => scatter(p, 8, [-0.78, 0.78, 0.5, 1.08], (x, y) => star(p, x, y, 0.014)));
      moon(p, -0.6, 0.62, 0.07, '#fff3c4', sky);
    },
    title: { y: 0.86, width: 1.14, color: '#fff3d1', shadow: 'rgba(5,10,30,0.7)' },
    ground: (p) => {
      p.fill('#eef3fb', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('#ffffff', () => scatter(p, 40, [-0.78, 0.78, 0.02, 1.08], (x, y) => p.circle(x, y, 0.02)));
    },
    layers: [
      {
        h: 0.58,
        draw: (p) => {
          const peaks = [-0.82, 0.24, -0.6, 0.44, -0.42, 0.3, -0.2, 0.5, 0.0, 0.34, 0.22, 0.48, 0.42, 0.3, 0.62, 0.46, 0.82, 0.3];
          p.fill('#2f4d7c', () => p.poly([-0.82, 0, ...peaks, 0.82, 0]));
          p.fill('#e8f0ff', () => {
            for (let i = 2; i < peaks.length - 2; i += 2) {
              const [x, y] = [peaks[i], peaks[i + 1]];
              if (y < 0.4) continue;
              const t = 0.3;
              const [lx, ly, rx, ry] = [peaks[i - 2], peaks[i - 1], peaks[i + 2], peaks[i + 3]];
              p.poly([x + (lx - x) * t, y + (ly - y) * t, x, y, x + (rx - x) * t, y + (ry - y) * t, x, y - 0.04]);
            }
          });
        },
      },
      {
        h: 0.44,
        draw: (p) => {
          for (let i = 0; i < 13; i++) {
            const x = -0.76 + i * 0.127 + (p.rand() - 0.5) * 0.03;
            if (Math.abs(x) < 0.16) continue;
            pine(p, x, 0.12, 0.2 + p.rand() * 0.18, i % 2 ? '#1d5a4c' : '#246a58', '#eef4ff');
          }
          p.fill('#dfe8f7', () => p.band(0.04, [[6, 0.3, 0.01]]));
        },
      },
      {
        h: 0.58,
        draw: (p) => {
          pine(p, 0, 0.46, 0.5, '#237a5b', '#f4f8ff', 4);
          p.fill('#ffd166', () => star(p, 0, 0.52, 0.045));
          const balls: [number, number, string][] = [
            [-0.1, 0.18, '#ff5d5d'],
            [0.09, 0.22, '#6fd3ff'],
            [-0.04, 0.3, '#ffd166'],
            [0.06, 0.36, '#ff5d5d'],
            [-0.05, 0.42, '#6fd3ff'],
            [0.15, 0.14, '#ffd166'],
            [-0.17, 0.12, '#6fd3ff'],
          ];
          for (const [x, y, color] of balls) p.fill(color, () => p.circle(x, y, 0.016));
          gift(p, -0.2, 0.09, 0.07, '#ff5d5d', '#ffd166');
          gift(p, 0.21, 0.08, 0.06, '#6fd3ff', '#ffffff');
          house(p, -0.56, 0.18, 0.12, '#b65c4a', '#f4f8ff', '#ffd76a');
          house(p, 0.6, 0.14, 0.1, '#7a5aa6', '#f4f8ff', '#ffd76a');
        },
      },
      {
        h: 0.14,
        draw: (p) => p.fill('#f4f8ff', () => p.bumps(0.04, [0.05, 0.1])),
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.fill(deep, () => p.rrect(x - 0.03 * s, y - 0.3 * s, 0.06 * s, 0.08 * s, 0.01 * s));
      for (let i = 0; i < 3; i++) {
        const b = y - 0.24 * s + i * 0.13 * s;
        const half = (0.24 - i * 0.06) * s;
        p.fill(light, () => p.poly([x - half, b, x, b + 0.22 * s, x + half, b]));
      }
      p.fill(deep, () => star(p, x, y + 0.24 * s, 0.06 * s));
    },
    confetti: ['#ffffff'],
    snow: true,
  },

  congrats: {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,255,255,0.7)', () => scatter(p, 40, [-0.78, 0.78, 0.36, 1.08], (x, y) => p.circle(x, y, 0.003 + p.rand() * 0.005)));
      burst(p, -0.6, 0.6, 0.1, '#ffd166', 14);
      burst(p, 0.62, 0.62, 0.08, '#ff7ac6', 12);
    },
    title: { y: 0.86, width: 1.1, color: '#fff3d6', shadow: 'rgba(25,10,60,0.7)' },
    ground: (p) => {
      p.fill('#4b3393', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      const colors = ['#ffd166', '#ff7ac6', '#7ee8fa'];
      scatter(p, 70, [-0.78, 0.78, 0.02, 1.08], (x, y, i) => p.fill(colors[i % 3], () => p.rrect(x, y, 0.016, 0.008, 0.002)));
    },
    layers: [
      {
        h: 0.5,
        draw: (p) => {
          p.fill('#251a55', () => {
            let x = -0.82;
            while (x < 0.82) {
              const w = 0.07 + p.rand() * 0.08;
              const h = 0.14 + p.rand() * 0.26;
              p.ctx.rect(x, 0, w + 0.002, h);
              x += w;
            }
          });
          p.fill('#ffd98a', () => scatter(p, 60, [-0.78, 0.78, 0.04, 0.3], (x, y) => p.ctx.rect(x, y, 0.012, 0.016)));
        },
      },
      {
        h: 0.5,
        draw: (p) => {
          p.stroke('#ffe3a3', 0.008, () => {
            p.ctx.moveTo(-0.36, 0);
            p.ctx.quadraticCurveTo(-0.42, 0.2, -0.32, 0.34);
            p.ctx.moveTo(0.42, 0);
            p.ctx.quadraticCurveTo(0.48, 0.2, 0.38, 0.3);
          });
          burst(p, -0.32, 0.4, 0.08, '#ffd166', 12);
          burst(p, 0.38, 0.36, 0.07, '#7ee8fa', 10);
        },
      },
      {
        h: 0.58,
        draw: (p) => {
          p.fill('#c9d3e6', () => p.rrect(-0.5, 0, 0.34, 0.13, 0.01));
          p.fill('#e0a06a', () => p.rrect(0.16, 0, 0.34, 0.09, 0.01));
          p.fill('#ffcf4a', () => p.rrect(-0.17, 0, 0.34, 0.2, 0.01));
          p.fill('rgba(255,255,255,0.85)', () => {
            star(p, -0.33, 0.065, 0.03);
            star(p, 0, 0.1, 0.035);
            star(p, 0.33, 0.045, 0.026);
          });
          trophy(p, 0, 0.2, 1.4, '#ffd24a', '#fff3b0');
        },
      },
      {
        h: 0.16,
        draw: (p) => {
          const colors = ['#ff7ac6', '#ffd166', '#7ee8fa'];
          let x = -0.84;
          let i = 0;
          while (x < 0.84) {
            p.fill(colors[i % 3], () => p.poly([x, 0, x, 0.06, x + 0.05, 0.095, x + 0.1, 0.06, x + 0.1, 0]));
            x += 0.1;
            i += 1;
          }
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      trophy(p, x, y - 0.26 * s, 1.6 * s, light, deep);
    },
    confetti: ['#ffd166', '#ff7ac6', '#7ee8fa', '#ffffff', '#b89cff'],
  },

  other: {
    sky: (p, sky) => {
      p.fill(sky, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,111,145,0.35)', () => scatter(p, 16, [-0.76, 0.76, 0.5, 1.05], (x, y) => heart(p, x, y, 0.02 + p.rand() * 0.014)));
      cloud(p, -0.58, 0.62, 0.08, '#ffffff');
      cloud(p, 0.6, 0.66, 0.06, '#ffffff');
    },
    title: { y: 0.86, width: 1.14, color: '#6b1d36', shadow: 'rgba(255,255,255,0.65)' },
    ground: (p) => {
      p.fill('#ffc2cf', () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
      p.fill('rgba(255,255,255,0.5)', () => scatter(p, 40, [-0.78, 0.78, 0.02, 1.08], (x, y) => heart(p, x, y, 0.016)));
    },
    layers: [
      {
        h: 0.6,
        draw: (p) => {
          for (const [x, y, sz, color] of [
            [-0.5, 0.5, 0.1, '#ff5d7a'],
            [0.48, 0.52, 0.11, '#ff9db0'],
            [-0.3, 0.4, 0.075, '#ff7f9a'],
            [0.3, 0.38, 0.07, '#ffb3c1'],
          ] as [number, number, number, string][]) {
            p.stroke('#b0566b', 0.005, () => {
              p.ctx.moveTo(x, y - sz);
              p.ctx.quadraticCurveTo(x + 0.04, y / 2, x * 0.6, 0);
            });
            p.fill(color, () => heart(p, x, y, sz));
            p.fill('rgba(255,255,255,0.35)', () => p.ellipse(x - sz * 0.42, y + sz * 0.2, sz * 0.12, sz * 0.2, 0.6));
          }
          p.fill('#f7a8b8', () => p.band(0.2, [[3, 0.2, 0.05], [8, 1, 0.015]]));
        },
      },
      {
        h: 0.3,
        draw: (p) => {
          p.fill('#f28aa3', () => p.band(0.1, [[4, 2, 0.04]]));
          for (const [x, h] of [[-0.62, 0.22], [-0.42, 0.16], [0.44, 0.2], [0.64, 0.15]] as [number, number][]) {
            flower(p, x, h, 0.04, 6, '#ffffff', '#ffd166', { to: [x, 0], color: '#5c9c6e' });
          }
        },
      },
      {
        h: 0.42,
        draw: (p) => {
          envelope(p, 0, 0.5, 0.33, '#fffaf0', '#ffe4c4', '#e8456b');
          p.fill('#fffaf0', () => p.poly([-0.12, 0.33, 0.12, 0.33, 0.1, 0.4, -0.1, 0.4]));
          p.stroke('#e8b9c4', 0.006, () => {
            p.ctx.moveTo(-0.07, 0.37);
            p.ctx.lineTo(0.07, 0.37);
          });
        },
      },
      {
        h: 0.16,
        draw: (p) => {
          p.fill('#8bd17c', () => p.bumps(0.04, [0.03, 0.06]));
          scatter(p, 8, [-0.75, 0.75, 0.04, 0.08], (x, y, i) => flower(p, x, y, 0.022, 6, i % 2 ? '#ffffff' : '#ff8fab', '#ffd23f'));
        },
      },
    ],
    motif: (p, x, y, s, light, deep) => {
      p.fill(deep, () => heart(p, x + 0.08 * s, y - 0.02 * s, 0.2 * s));
      p.fill(light, () => heart(p, x - 0.06 * s, y + 0.04 * s, 0.17 * s));
    },
    confetti: ['#ff5d7a', '#ffd166', '#ffffff', '#ff9db0', '#8bd17c'],
  },
};

export function sceneOf(occasion: string): SceneArt {
  return SCENES[known(OCCASIONS, occasion) as keyof typeof SCENES];
}

// ---- Finishing: paper grain and a lit edge, so each layer reads as card stock. ----

let grain: HTMLCanvasElement | undefined;

function grainCanvas(): HTMLCanvasElement {
  if (grain) return grain;
  grain = document.createElement('canvas');
  grain.width = grain.height = 128;
  const c = grain.getContext('2d') as CanvasRenderingContext2D;
  const img = c.createImageData(128, 128);
  const rand = random(3);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 226 + rand() * 29;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return grain;
}

/** Paper grain over what is drawn, and a lighter cut edge facing the light. Keeps transparency. */
export function finish(p: Pen, edge = true): void {
  const { canvas, ctx } = p;
  const mask = document.createElement('canvas');
  mask.width = canvas.width;
  mask.height = canvas.height;
  (mask.getContext('2d') as CanvasRenderingContext2D).drawImage(canvas, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (edge) {
    // Shade everything but a thin rim along the top and left edges: the cut catches the light.
    const off = Math.max(1.5, canvas.width / 600);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.1;
    ctx.filter = 'brightness(0)';
    ctx.drawImage(mask, off, off);
    ctx.filter = 'none';
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat') as CanvasPattern;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, 0, 0);
  ctx.restore();
}

// ---- Words ----

function isRtl(text: string): boolean {
  const strong = /[֐-ࣿ]|[A-Za-zÀ-ɏ]/.exec(text);
  return Boolean(strong && /[֐-ࣿ]/.test(strong[0]));
}

/** Breaks a title into at most `maxLines` lines that fit `width` pixels, shrinking the size until they do. */
export function fitLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  maxLines: number,
  start: number,
  min: number,
  weight = 700,
): { lines: string[]; size: number } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  for (let size = start; size >= min; size = Math.floor(size * 0.92)) {
    ctx.font = `${weight} ${size}px ${TITLE_FONT}`;
    const lines: string[] = [];
    let line = '';
    let fits = true;
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= width) {
        line = next;
      } else if (!line) {
        fits = false;
        break;
      } else {
        lines.push(line);
        line = word;
        if (ctx.measureText(word).width > width) {
          fits = false;
          break;
        }
      }
    }
    if (line) lines.push(line);
    if (fits && lines.length <= maxLines) return { lines, size };
  }
  // Still too long at the smallest size: cut it.
  ctx.font = `${weight} ${min}px ${TITLE_FONT}`;
  const lines: string[] = [];
  let line = '';
  for (const ch of [...text.trim()]) {
    if (ctx.measureText(line + ch).width > width) {
      lines.push(line);
      line = ch.trimStart();
      if (lines.length === maxLines) break;
    } else {
      line += ch;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines) lines[maxLines - 1] = `${lines[maxLines - 1].replace(/.$/u, '')}…`;
  return { lines, size: min };
}

function words(
  p: Pen,
  text: string,
  at: { x: number; y: number; width: number; lines: number; size: number },
  color: string,
  shadow?: string,
): void {
  const c = p.ctx;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  const { lines, size } = fitLines(c, text, at.width * p.s, at.lines, at.size * p.s, at.size * p.s * 0.45);
  c.font = `700 ${size}px ${TITLE_FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.direction = isRtl(text) ? 'rtl' : 'ltr';
  const lead = size * 1.06;
  const top = p.py(at.y) - ((lines.length - 1) * lead) / 2;
  lines.forEach((line, i) => {
    const y = top + i * lead;
    if (shadow) {
      c.fillStyle = shadow;
      c.fillText(line, p.px(at.x) + size * 0.03, y + size * 0.05);
    }
    c.fillStyle = color;
    c.fillText(line, p.px(at.x), y);
  });
  c.restore();
}

// ---- The faces of the card ----

/** The inside of the back page: the sky, and the title written across it. */
export function drawBackdrop(canvas: HTMLCanvasElement, occasion: string, title: string, res: number): void {
  const scene = sceneOf(occasion);
  const p = new Pen(canvas, CARD.d, res, 11);
  const [top, bottom] = skyOf(occasion);
  scene.sky(p, p.vertical(top, bottom));
  finish(p, false);
  words(p, title, { x: 0, y: scene.title.y, width: scene.title.width, lines: 2, size: 0.15 }, scene.title.color, scene.title.shadow);
}

/** The floor of the card that the layers stand on. Its top edge (y = CARD.d) is the fold. */
export function drawGround(canvas: HTMLCanvasElement, occasion: string, res: number): void {
  const p = new Pen(canvas, CARD.d, res, 5);
  sceneOf(occasion).ground(p);
  finish(p, false);
}

/** One pop-up layer, on a transparent canvas. */
export function drawLayer(canvas: HTMLCanvasElement, layer: LayerArt, res: number, seed: number): void {
  const p = new Pen(canvas, layer.h, res, seed);
  layer.draw(p);
  finish(p);
}

/** The front cover: the cover colour, a frame, the occasion's picture and the title. Its top edge is the fold. */
export function drawCover(canvas: HTMLCanvasElement, occasion: string, cover: string, title: string, res: number): void {
  const look = coverLook(cover);
  const scene = sceneOf(occasion);
  const p = new Pen(canvas, CARD.d, res, 2);
  p.fill(look.paper, () => p.ctx.rect(-0.8, 0, 1.6, CARD.d));
  // A pattern of tiny dots in the deeper tone, and a frame.
  p.fill(look.deep, () => {
    for (let x = -0.76; x < 0.8; x += 0.06) for (let y = 0.04; y < 1.08; y += 0.06) p.circle(x + ((Math.round(y / 0.06) % 2) * 0.03), y, 0.0045);
  });
  p.fill(look.paper, () => p.rrect(-0.62, 0.16, 1.24, 0.82, 0.05));
  p.stroke(look.ink, 0.006, () => p.rrect(-0.68, 0.1, 1.36, 0.94, 0.07));
  p.stroke(look.deep, 0.004, () => p.rrect(-0.655, 0.125, 1.31, 0.89, 0.06));
  scene.motif(p, 0, 0.74, 0.62, '#ffffff', look.deep);
  finish(p, false);
  words(p, title, { x: 0, y: 0.36, width: 1.14, lines: 3, size: 0.15 }, look.ink);
}

/** Waits for the title fonts, so the first drawing already uses them. */
export async function fontsReady(title: string): Promise<void> {
  if (!('fonts' in document)) return;
  try {
    await Promise.race([
      Promise.all([document.fonts.load(`700 40px ${TITLE_FONT}`, title || 'Aa'), document.fonts.ready]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch {
    // The system serif is fine.
  }
}
