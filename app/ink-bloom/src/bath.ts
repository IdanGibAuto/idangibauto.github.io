// The marbling bath: drops of ink float on water, and a needle drawn through them pulls the
// rings into hearts, leaves and flowers. Pure rules with no screen and no Math.random.
//
// Written for this game from the closed forms of "mathematical marbling" (S. Lu, A. Jaffer and
// others, 2012): a drop of radius r at c moves every point p of the ink already floating to
//   c + (p − c) · √(1 + r² / |p − c|²),
// which keeps each colour's area, so the older ink becomes rings around the new drop. The needle
// is a series of small steps; each step carries nearby ink along with it, fully at the needle and
// less with distance. (A working name and folder until the name search.)
//
// The bath is the paper's square, 1 × 1, x to the right and y down, as on a screen.

export interface Ink {
  /** Index into the palette. */
  color: number;
  /** The outline: x0, y0, x1, y1, … (closed: the last point joins the first). */
  pts: number[];
}

export interface Bath {
  inks: Ink[];
}

export type Move =
  | { t: 'drop'; x: number; y: number; r: number; color: number }
  | { t: 'stroke'; path: [number, number][] };

/** Longest edge an outline may keep before a point is added in its middle. */
export const MAX_EDGE = 0.005;
/** No outline grows past this many points (a guard for long, busy prints). */
export const MAX_POINTS_PER_INK = 6000;
/** How far from the needle the ink still moves at half the needle's speed. */
export const GRIP = 0.022;
/** The needle's step: a stroke is applied as many small pushes this long. */
export const STEP = 0.004;

export function newBath(): Bath {
  return { inks: [] };
}

export function cloneBath(bath: Bath): Bath {
  return { inks: bath.inks.map((k) => ({ color: k.color, pts: k.pts.slice() })) };
}

/** Drops a circle of ink; every ink already floating is pushed outward around it. */
export function drop(bath: Bath, x: number, y: number, r: number, color: number): void {
  const r2 = r * r;
  for (const ink of bath.inks) {
    const p = ink.pts;
    for (let i = 0; i < p.length; i += 2) {
      const dx = p[i] - x;
      const dy = p[i + 1] - y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1e-12) d2 = 1e-12;
      const f = Math.sqrt(1 + r2 / d2);
      p[i] = x + dx * f;
      p[i + 1] = y + dy * f;
    }
    refine(ink);
  }
  const n = Math.max(48, Math.ceil((2 * Math.PI * r) / MAX_EDGE));
  const pts: number[] = new Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts[i * 2] = x + Math.cos(a) * r;
    pts[i * 2 + 1] = y + Math.sin(a) * r;
  }
  bath.inks.push({ color, pts });
}

/** One small push of the needle from (qx, qy) by (vx, vy). */
function push(bath: Bath, qx: number, qy: number, vx: number, vy: number): void {
  const g2 = GRIP * GRIP;
  const reach2 = (GRIP * 14) ** 2;
  for (const ink of bath.inks) {
    const p = ink.pts;
    for (let i = 0; i < p.length; i += 2) {
      const dx = p[i] - qx;
      const dy = p[i + 1] - qy;
      const d2 = dx * dx + dy * dy;
      if (d2 > reach2) continue;
      const k = g2 / (g2 + d2);
      p[i] += vx * k;
      p[i + 1] += vy * k;
    }
  }
}

/** Draws the needle along a path (in the bath's units). Returns nothing; the bath changes in place. */
export function stroke(bath: Bath, path: [number, number][]): void {
  for (let s = 1; s < path.length; s++) {
    const [ax, ay] = path[s - 1];
    const [bx, by] = path[s];
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 1e-9) continue;
    const steps = Math.ceil(len / STEP);
    const vx = (bx - ax) / steps;
    const vy = (by - ay) / steps;
    for (let i = 0; i < steps; i++) {
      push(bath, ax + vx * (i + 0.5), ay + vy * (i + 0.5), vx, vy);
      if (i % 8 === 7) bath.inks.forEach(refine);
    }
    bath.inks.forEach(refine);
  }
}

export function apply(bath: Bath, move: Move): void {
  if (move.t === 'drop') drop(bath, move.x, move.y, move.r, move.color);
  else stroke(bath, move.path);
}

export function play(moves: Move[]): Bath {
  const bath = newBath();
  for (const m of moves) apply(bath, m);
  return bath;
}

/** Adds a point in the middle of every edge longer than MAX_EDGE, so curves stay smooth. */
function refine(ink: Ink): void {
  const p = ink.pts;
  const n = p.length / 2;
  if (n >= MAX_POINTS_PER_INK) return;
  let needs = false;
  const m2 = MAX_EDGE * MAX_EDGE;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const dx = p[j * 2] - p[i * 2];
    const dy = p[j * 2 + 1] - p[i * 2 + 1];
    if (dx * dx + dy * dy > m2) {
      needs = true;
      break;
    }
  }
  if (!needs) return;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const x0 = p[i * 2];
    const y0 = p[i * 2 + 1];
    const x1 = p[j * 2];
    const y1 = p[j * 2 + 1];
    out.push(x0, y0);
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d > MAX_EDGE && out.length / 2 < MAX_POINTS_PER_INK) {
      const parts = Math.min(Math.ceil(d / MAX_EDGE), 16);
      for (let k = 1; k < parts; k++) out.push(x0 + ((x1 - x0) * k) / parts, y0 + ((y1 - y0) * k) / parts);
    }
  }
  ink.pts = out;
}

/** The area inside an outline (shoelace), always positive. */
export function areaOf(pts: number[]): number {
  let a = 0;
  const n = pts.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    a += pts[i * 2] * pts[j * 2 + 1] - pts[j * 2] * pts[i * 2 + 1];
  }
  return Math.abs(a) / 2;
}

// ── Reading a print ──────────────────────────────────────────────────────────────────────

/**
 * The print as a grid of n × n cells: 0 where the paper shows, else 1 + the palette index of the
 * ink on top. Inks are laid in the order they were dropped, each filled by scanlines (even-odd).
 */
export function paint(bath: Bath, n: number): Uint8Array {
  const grid = new Uint8Array(n * n);
  const rows: number[][] = Array.from({ length: n }, () => []);
  for (const ink of bath.inks) {
    for (const r of rows) r.length = 0;
    const p = ink.pts;
    const count = p.length / 2;
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      const y0 = p[i * 2 + 1] * n - 0.5;
      const y1 = p[j * 2 + 1] * n - 0.5;
      if (y0 === y1) continue;
      const x0 = p[i * 2] * n - 0.5;
      const x1 = p[j * 2] * n - 0.5;
      const lo = Math.max(0, Math.ceil(Math.min(y0, y1)));
      const hi = Math.min(n - 1, Math.ceil(Math.max(y0, y1)) - 1);
      for (let row = lo; row <= hi; row++) {
        const t = (row - y0) / (y1 - y0);
        if (t < 0 || t >= 1) continue;
        rows[row].push(x0 + (x1 - x0) * t);
      }
    }
    const v = ink.color + 1;
    for (let row = 0; row < n; row++) {
      const xs = rows[row];
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(0, Math.ceil(xs[k]));
        const to = Math.min(n - 1, Math.floor(xs[k + 1]));
        for (let col = from; col <= to; col++) grid[row * n + col] = v;
      }
    }
  }
  return grid;
}

/** Cells the print is compared on: coarse enough that a steady hand needn't be exact. */
export const MATCH_N = 32;

/** A print may sit up to this many cells off the card's place and still be read as the same motif. */
export const SLACK = 2;
/** Overlap below this reads as 0%: a drop with no stroke is most of a heart's area, but not a heart. */
export const FLOOR = 0.5;

/**
 * How close a print is to the card, 0 to 100. For every colour on either, the share of the cells
 * it covers on both (overlap over union, weighted by the cells it covers), at the best of small
 * shifts (a hand can't place a drop exactly, and the motif is what matters, not its place);
 * then stretched from FLOOR to 1, so the score speaks about the shape.
 */
export function likeness(card: Bath, print: Bath): number {
  const a = soften(paint(card, MATCH_N * 2), MATCH_N);
  const b = soften(paint(print, MATCH_N * 2), MATCH_N);
  let best = 0;
  for (let sy = -SLACK; sy <= SLACK; sy++) for (let sx = -SLACK; sx <= SLACK; sx++) best = Math.max(best, overlap(a, b, sx, sy));
  return Math.round(100 * Math.min(1, Math.max(0, (best - FLOOR) / (1 - FLOOR))));
}

function overlap(a: Softened, b: Softened, sx: number, sy: number): number {
  const n = MATCH_N;
  const colors = Math.max(a.colors, b.colors);
  let both = 0;
  let either = 0;
  for (let c = 0; c < colors; c++) {
    const x = a.share[c];
    const y = b.share[c];
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const u = x ? x[row * n + col] : 0;
        const r = row + sy;
        const k = col + sx;
        const v = y && r >= 0 && r < n && k >= 0 && k < n ? y[r * n + k] : 0;
        both += Math.min(u, v);
        either += Math.max(u, v);
      }
    }
    // Ink of the print shifted off the grid still counts against it.
    if (y) {
      for (let row = 0; row < n; row++)
        for (let col = 0; col < n; col++) {
          const r = row - sy;
          const k = col - sx;
          if (r < 0 || r >= n || k < 0 || k >= n) either += y[row * n + col];
        }
    }
  }
  return either === 0 ? 1 : both / either;
}

interface Softened {
  colors: number;
  share: Float32Array[];
}

/** Averages a 2n grid into n cells: for each colour, the share of each cell it covers. */
function soften(grid: Uint8Array, n: number): Softened {
  let colors = 0;
  for (const v of grid) if (v > colors) colors = v;
  const share = Array.from({ length: colors }, () => new Float32Array(n * n));
  const big = n * 2;
  for (let row = 0; row < big; row++) {
    for (let col = 0; col < big; col++) {
      const v = grid[row * big + col];
      if (v) share[v - 1][(row >> 1) * n + (col >> 1)] += 0.25;
    }
  }
  return { colors, share };
}
