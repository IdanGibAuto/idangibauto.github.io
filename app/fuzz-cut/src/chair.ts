// The barber's chair: a fuzzy customer, a shape on a card, and clippers.
// Pure rules with no screen and no Math.random: the fur is a grid of cells, the clippers
// clear a disc of it, fur that is no longer joined to the face falls off, and the mirror
// says how much of the shape came out. (A working name and folder until Monday's name search.)

/** Cells along one side of the chair's square. The square is 1 × 1 in the game's own units. */
export const N = 96;
/** The face sits in the middle and can't be cut: every shape on a card contains it. */
export const FACE = { x: 0.5, y: 0.5, r: 0.13 };
/** No card's shape reaches further than this from the face's middle, and every coat reaches at least this far. */
export const REACH = 0.36;
/** The clippers' radius. */
export const CLIPPERS = 0.04;

export type Grid = Uint8Array;

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── The shapes on the cards ──────────────────────────────────────────────────────────────
// Each says whether a point is inside it. u goes right and v goes up, from the face's middle.

type Inside = (u: number, v: number) => boolean;

function polygon(points: [number, number][]): Inside {
  return (u, v) => {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if (yi > v !== yj > v && u < ((xj - xi) * (v - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
}

function ring(count: number, radius: (i: number) => number, turn = 0): [number, number][] {
  return Array.from({ length: count }, (_, i) => {
    const a = Math.PI / 2 + turn + (i * 2 * Math.PI) / count;
    return [Math.cos(a) * radius(i), Math.sin(a) * radius(i)] as [number, number];
  });
}

const disc = (cx: number, cy: number, r: number): Inside => (u, v) => (u - cx) ** 2 + (v - cy) ** 2 <= r * r;
const oval = (cx: number, cy: number, rx: number, ry: number): Inside => (u, v) =>
  ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
const any = (...parts: Inside[]): Inside => (u, v) => parts.some((p) => p(u, v));

export type Level = 'easy' | 'medium' | 'hard';
export interface Shape {
  id: string;
  /** Its English name, for tests and scripts. What the page calls it is `shapes` in words/. */
  name: string;
  level: Level;
  inside: Inside;
}

export const SHAPES: Shape[] = [
  { id: 'circle', name: 'circle', level: 'easy', inside: disc(0, 0, 0.27) },
  { id: 'egg', name: 'egg', level: 'easy', inside: oval(0, 0.02, 0.23, 0.31) },
  { id: 'square', name: 'square', level: 'easy', inside: (u, v) => Math.max(Math.abs(u), Math.abs(v)) <= 0.24 },
  { id: 'triangle', name: 'triangle', level: 'medium', inside: polygon(ring(3, () => 0.34)) },
  { id: 'diamond', name: 'diamond', level: 'medium', inside: (u, v) => Math.abs(u) / 0.24 + Math.abs(v) / 0.34 <= 1 },
  { id: 'hexagon', name: 'hexagon', level: 'medium', inside: polygon(ring(6, () => 0.3, Math.PI / 6)) },
  {
    id: 'house',
    name: 'house',
    level: 'medium',
    inside: polygon([[-0.23, -0.24], [0.23, -0.24], [0.23, 0.08], [0, 0.33], [-0.23, 0.08]]),
  },
  {
    id: 'plus',
    name: 'plus',
    level: 'medium',
    inside: (u, v) => (Math.abs(u) <= 0.15 && Math.abs(v) <= 0.31) || (Math.abs(v) <= 0.15 && Math.abs(u) <= 0.31),
  },
  {
    id: 'drop',
    name: 'raindrop',
    level: 'medium',
    inside: any(disc(0, -0.08, 0.23), polygon([[-0.2, 0.02], [0, 0.34], [0.2, 0.02]])),
  },
  { id: 'star', name: 'star', level: 'hard', inside: polygon(ring(10, (i) => (i % 2 ? 0.175 : 0.35))) },
  {
    id: 'heart',
    name: 'heart',
    level: 'hard',
    inside: (u, v) => {
      const x = u / 0.26;
      const y = (v + 0.03) / 0.26;
      return (x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0;
    },
  },
  {
    id: 'cat',
    name: 'cat',
    level: 'hard',
    inside: any(
      oval(0, -0.05, 0.27, 0.23),
      polygon([[-0.26, 0.02], [-0.2, 0.29], [-0.03, 0.14]]),
      polygon([[0.26, 0.02], [0.2, 0.29], [0.03, 0.14]]),
    ),
  },
  {
    id: 'bunny',
    name: 'bunny',
    level: 'hard',
    inside: any(disc(0, -0.07, 0.21), oval(-0.1, 0.17, 0.065, 0.17), oval(0.1, 0.17, 0.065, 0.17)),
  },
  {
    id: 'arrow',
    name: 'arrow',
    level: 'hard',
    inside: polygon([[0, 0.35], [0.3, 0.03], [0.15, 0.03], [0.15, -0.3], [-0.15, -0.3], [-0.15, 0.03], [-0.3, 0.03]]),
  },
  {
    id: 'cloud',
    name: 'cloud',
    level: 'hard',
    inside: any(disc(0, 0.02, 0.2), disc(-0.18, -0.06, 0.14), disc(0.18, -0.06, 0.14), disc(-0.08, 0.14, 0.13), disc(0.1, 0.12, 0.12), (u, v) => Math.abs(u) <= 0.18 && v <= 0 && v >= -0.2),
  },
  {
    id: 'mushroom',
    name: 'mushroom',
    level: 'hard',
    inside: any((u, v) => v >= 0 && oval(0, 0, 0.33, 0.3)(u, v), (u, v) => Math.abs(u) <= 0.14 && v <= 0 && v >= -0.31, disc(0, 0, 0.14)),
  },
];

export const shapeOf = (id: string): Shape => SHAPES.find((s) => s.id === id) ?? SHAPES[0];

const cellX = (i: number) => (i + 0.5) / N;

/** A shape as a grid: 1 where the card's shape is. */
export function targetOf(shape: Shape): Grid {
  const g = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      // The grid's rows go down the screen; a shape's v goes up.
      if (shape.inside(cellX(i) - FACE.x, FACE.y - cellX(j))) g[j * N + i] = 1;
    }
  }
  return g;
}

// ── The customer's coat ──────────────────────────────────────────────────────────────────

/** How far the uncut coat reaches at each angle: a scruffy outline that belongs to the seed. */
export function coatEdge(seed: number): (angle: number) => number {
  const r = rng(seed ^ 0x5bd1e995);
  const waves = [2, 3, 5, 7, 11].map((k) => ({ k, amp: (0.012 + r() * 0.012) / Math.sqrt(k / 2), phase: r() * Math.PI * 2 }));
  return (angle) => {
    let d = 0.43;
    for (const w of waves) d += Math.sin(angle * w.k + w.phase) * w.amp;
    return Math.max(REACH + 0.02, Math.min(0.485, d));
  };
}

/** The coat before the first cut. */
export function coatOf(seed: number): Grid {
  const edge = coatEdge(seed);
  const g = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const u = cellX(i) - FACE.x;
      const v = cellX(j) - FACE.y;
      if (Math.hypot(u, v) <= edge(Math.atan2(v, u))) g[j * N + i] = 1;
    }
  }
  return g;
}

// ── Clippers ─────────────────────────────────────────────────────────────────────────────

const onFace = (x: number, y: number) => (x - FACE.x) ** 2 + (y - FACE.y) ** 2 <= FACE.r * FACE.r;

/** Clears the fur under the clippers at one place. The face is never cut. Returns the cells cleared. */
export function cut(grid: Grid, x: number, y: number, r = CLIPPERS): number {
  let cleared = 0;
  const lo = (c: number) => Math.max(0, Math.floor((c - r) * N));
  const hi = (c: number) => Math.min(N - 1, Math.ceil((c + r) * N));
  for (let j = lo(y); j <= hi(y); j++) {
    for (let i = lo(x); i <= hi(x); i++) {
      const k = j * N + i;
      if (!grid[k]) continue;
      const cx = cellX(i);
      const cy = cellX(j);
      if ((cx - x) ** 2 + (cy - y) ** 2 > r * r || onFace(cx, cy)) continue;
      grid[k] = 0;
      cleared++;
    }
  }
  return cleared;
}

/** The clippers dragged from one place to the next. */
export function cutStroke(grid: Grid, x0: number, y0: number, x1: number, y1: number, r = CLIPPERS): number {
  const steps = Math.max(1, Math.ceil((Math.hypot(x1 - x0, y1 - y0) * N) / 1.5));
  let cleared = 0;
  for (let s = 0; s <= steps; s++) cleared += cut(grid, x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps, r);
  return cleared;
}

export interface Tuft {
  /** How many cells fell. */
  cells: number;
  /** Its middle, and the box around it, in the game's units. */
  x: number;
  y: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Fur that is no longer joined to the face falls off: cut all the way round a tuft and it drops
 * in one piece. Clears those cells and returns the tufts, biggest first, for the screen to drop.
 */
export function shed(grid: Grid): Tuft[] {
  const seen = new Uint8Array(N * N);
  const stack: number[] = [];
  const spread = (from: number, each?: (k: number) => void) => {
    stack.push(from);
    seen[from] = 1;
    while (stack.length) {
      const k = stack.pop()!;
      each?.(k);
      const i = k % N;
      if (i > 0 && grid[k - 1] && !seen[k - 1]) { seen[k - 1] = 1; stack.push(k - 1); }
      if (i < N - 1 && grid[k + 1] && !seen[k + 1]) { seen[k + 1] = 1; stack.push(k + 1); }
      if (k >= N && grid[k - N] && !seen[k - N]) { seen[k - N] = 1; stack.push(k - N); }
      if (k < N * N - N && grid[k + N] && !seen[k + N]) { seen[k + N] = 1; stack.push(k + N); }
    }
  };
  // The face can't be cut, so its middle cell is always fur.
  spread(Math.floor(FACE.y * N) * N + Math.floor(FACE.x * N));
  const tufts: Tuft[] = [];
  for (let k = 0; k < N * N; k++) {
    if (!grid[k] || seen[k]) continue;
    const t = { cells: 0, x: 0, y: 0, left: 1, top: 1, right: 0, bottom: 0 };
    const fallen: number[] = [];
    spread(k, (c) => {
      const x = cellX(c % N);
      const y = cellX(Math.floor(c / N));
      t.cells++;
      t.x += x;
      t.y += y;
      t.left = Math.min(t.left, x);
      t.right = Math.max(t.right, x);
      t.top = Math.min(t.top, y);
      t.bottom = Math.max(t.bottom, y);
      fallen.push(c);
    });
    for (const c of fallen) grid[c] = 0;
    t.x /= t.cells;
    t.y /= t.cells;
    tufts.push(t);
  }
  return tufts.sort((a, b) => b.cells - a.cells);
}

// ── The mirror ───────────────────────────────────────────────────────────────────────────

export interface Verdict {
  /** How much of the shape came out, 0 to 100: the fur and the card's shape, overlap over both together. */
  percent: number;
  /** Fur left outside the shape, and shape cut away, as shares of the shape's size. */
  shaggy: number;
  bald: number;
}

export function mirror(grid: Grid, target: Grid): Verdict {
  let both = 0;
  let either = 0;
  let extra = 0;
  let missing = 0;
  let size = 0;
  for (let k = 0; k < N * N; k++) {
    const f = grid[k];
    const t = target[k];
    if (t) size++;
    if (f && t) both++;
    if (f || t) either++;
    if (f && !t) extra++;
    if (!f && t) missing++;
  }
  return { percent: either ? Math.round((100 * both) / either) : 0, shaggy: extra / size, bald: missing / size };
}

/** Coins the customer leaves, 0 to 5. */
export function tipFor(percent: number): number {
  return percent >= 93 ? 5 : percent >= 85 ? 4 : percent >= 75 ? 3 : percent >= 62 ? 2 : percent >= 48 ? 1 : 0;
}

/** How the customer takes it. What they say into the mirror, in each language, is `moods` in words/. */
export type Mood = 'perfect' | 'sharp' | 'bald' | 'nice' | 'nearly' | 'odd' | 'hat';
export function moodOf(v: Verdict): Mood {
  if (v.percent >= 93) return 'perfect';
  if (v.percent >= 85) return 'sharp';
  if (v.bald > v.shaggy * 1.5 && v.bald > 0.08) return 'bald';
  if (v.percent >= 75) return 'nice';
  if (v.percent >= 62) return 'nearly';
  if (v.percent >= 48) return 'odd';
  return 'hat';
}

// ── A day at the chair ───────────────────────────────────────────────────────────────────

export interface Customer {
  /** The seed of this customer's coat. */
  seed: number;
  name: string;
  shape: string;
  /** Seconds in the chair. */
  seconds: number;
  /** Which of the coat colours, 0 to 5. */
  coat: number;
}

export const CUSTOMERS_A_DAY = 5;
const LEVELS: Level[] = ['easy', 'medium', 'medium', 'hard', 'hard'];
/** Seconds in the chair, from the first cut. Once round a shape is 2 to 3 units of travel and a careful hand does about one a second, so these leave time for a second pass and a few repairs, and no more: the clock is what makes it a game. Only shown and timed: changing these changes no link. */
const SECONDS = [16, 15, 14, 13, 12];
export const NAMES = ['Mop', 'Bramble', 'Tuft', 'Moss', 'Fizz', 'Dandy', 'Burr', 'Pom', 'Thistle', 'Wisp', 'Shag', 'Noodle', 'Bristle', 'Plume', 'Fern', 'Scruff'];

/** The day's five customers: the same for everyone who has the seed, easy first. */
export function dayOf(seed: number): Customer[] {
  const r = rng(seed);
  const used = new Set<string>();
  const names = new Set<string>();
  return LEVELS.map((level, i) => {
    const pool = SHAPES.filter((s) => s.level === level && !used.has(s.id));
    const shape = pool[Math.floor(r() * pool.length)];
    used.add(shape.id);
    let name = NAMES[Math.floor(r() * NAMES.length)];
    while (names.has(name)) name = NAMES[(NAMES.indexOf(name) + 1) % NAMES.length];
    names.add(name);
    return { seed: Math.floor(r() * 0xffffffff) >>> 0, name, shape: shape.id, seconds: SECONDS[i], coat: (Math.floor(r() * 6) + i) % 6 };
  });
}

// ── The link ─────────────────────────────────────────────────────────────────────────────
// `#<seed>` is a day to play; `#<seed>.<scores>` is a day someone finished, to beat:
// the seed in base 36, then two base-36 digits a customer.

export function encodeDay(seed: number, percents: number[] = []): string {
  const scores = percents.map((p) => Math.max(0, Math.min(100, Math.round(p))).toString(36).padStart(2, '0')).join('');
  return (seed >>> 0).toString(36) + (scores ? '.' + scores : '');
}

export function decodeDay(hash: string): { seed: number; percents: number[] } | null {
  const m = /^#?([0-9a-z]{1,7})(?:\.((?:[0-9a-z]{2}){5}))?$/.exec(hash);
  if (!m) return null;
  const seed = parseInt(m[1], 36);
  if (!(seed <= 0xffffffff)) return null;
  const percents = (m[2]?.match(/../g) ?? []).map((d) => parseInt(d, 36));
  if (percents.some((p) => p > 100)) return null;
  return { seed, percents };
}

// ── A stand-in barber, for sizing the rounds ─────────────────────────────────────────────

export interface Hand {
  /** How far the hand strays from the line it means to follow, in the game's units. 0 is a perfect hand. */
  wobble: number;
  /** How far outside the shape the hand aims to keep the clippers' edge. */
  margin: number;
  seed?: number;
}

/**
 * Goes once round the card's shape with the clippers just outside it, so the rest of the coat
 * falls off. Returns the verdict and how far the clippers travelled (a hand does about one unit a second).
 */
export function barber(customer: Customer, hand: Hand): { verdict: Verdict; travelled: number; grid: Grid } {
  const shape = shapeOf(customer.shape);
  const target = targetOf(shape);
  const grid = coatOf(customer.seed);
  const r = rng(hand.seed ?? 1);
  const touches = (x: number, y: number, reach: number) => {
    for (let j = Math.max(0, Math.floor((y - reach) * N)); j <= Math.min(N - 1, Math.ceil((y + reach) * N)); j++) {
      for (let i = Math.max(0, Math.floor((x - reach) * N)); i <= Math.min(N - 1, Math.ceil((x + reach) * N)); i++) {
        if (target[j * N + i] && (cellX(i) - x) ** 2 + (cellX(j) - y) ** 2 < reach * reach) return true;
      }
    }
    return false;
  };
  const STEPS = 360;
  let drift = 0;
  let last: [number, number] | null = null;
  let first: [number, number] | null = null;
  let travelled = 0;
  for (let s = 0; s <= STEPS; s++) {
    const a = (s / STEPS) * Math.PI * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    // Out from the face along this ray, to the nearest place where the clippers clear the shape.
    let d = FACE.r;
    while (d < 0.5 && touches(FACE.x + dx * d, FACE.y + dy * d, CLIPPERS + hand.margin)) d += 0.5 / N;
    drift = drift * 0.9 + (r() - 0.5) * hand.wobble * 0.6;
    d = Math.max(FACE.r, d + drift);
    const p: [number, number] = s === STEPS && first ? first : [FACE.x + dx * d, FACE.y + dy * d];
    if (last) {
      cutStroke(grid, last[0], last[1], p[0], p[1]);
      travelled += Math.hypot(p[0] - last[0], p[1] - last[1]);
    } else first = p;
    last = p;
  }
  shed(grid);
  return { verdict: mirror(grid, target), travelled, grid };
}
