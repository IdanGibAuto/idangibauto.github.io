// Made You a Latte: the milk. Pure rules, no screen, no clock, no Math.random.
//
// A cup is a list of moves (pours and pulls). The same moves always make the same cup,
// so a link can carry the cup itself: the friend's page pours it again from the moves.
//
// The maths is Aubrey Jaffer's marbling (a drop of radius r moves every point P to
// C + (P - C) * sqrt(1 + r^2 / |P - C|^2), areas kept), written here from the formula,
// with a stick made for foam: it grips wide, holds the foam at less than its own speed,
// and lets go along the pull, so a pull dents a pour and draws a point instead of
// cutting it in two (briefs/made-you-a-latte.md, step 6).
//
// ONCE LINKS EXIST, NEVER CHANGE WHAT A MOVE DOES (the constants below, pour, pullSeg,
// refine). New behaviour gets a new version letter in the link, and "a" keeps these rules.
// The hand's helpers (aimPour, aimPull, radiusAt, MILK) only decide which moves are
// recorded; they may change freely.

/** The coffee's surface: a circle of this radius round (0.5, 0.5) in a unit square. */
export const CUP = 0.45;
export const GRIP = 0.05; // how wide the stick grips: about half a pour
export const HOLD = 0.62; // under 1: the foam lags behind the stick
export const FADE = 0.9; // the grip fades along a pull
export const STEP = 0.004;
export const MAX_EDGE = 0.004;
export const MAXP = 9000;
const R0 = 0.004;
const POUR_STEPS = 14;

// The hand (free to change: these never touch what a recorded move does).
export const TAP = 0.045; // a tap always leaves a fingertip of milk
export const R_MAX = 0.17; // a pour held to its end
export const POUR_SECONDS = 1.4;
export const MILK = 0.09; // the milk in the jug, as the sum of r² it can pour
export const ONE_POUR = 0.018; // "Milk left: 3 pours" counts in these
export const THUMB = 0.14; // milk finds milk within this
export const FIND = 0.75; // …and slides this far onto its middle line
export const ONTO = 0.03; // …and this far in from its edge, so it lands on the milk
export const STICK_FIND = 0.7; // a pull near the milk's middle line leans onto it
export const MAX_PULLS = 6;
export const MAX_PULL_POINTS = 64;
export const NOTE_MAX = 40;

export interface Ink {
  pts: number[];
}
export interface Pour {
  t: 'p';
  x: number;
  y: number;
  r: number;
}
export interface Pull {
  t: 'l';
  path: [number, number][];
}
export type Move = Pour | Pull;
export interface Cup {
  /** Which cup of the week: 0 flat white … 6 caramel. */
  special: number;
  moves: Move[];
  note: string;
}

/** Coordinates in a link are thousandths; a move is rounded before it is poured. */
export const q = (v: number): number => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function refine(ink: Ink): void {
  const p = ink.pts;
  const n = p.length / 2;
  if (n >= MAXP) return;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const x0 = p[i * 2];
    const y0 = p[i * 2 + 1];
    const x1 = p[j * 2];
    const y1 = p[j * 2 + 1];
    out.push(x0, y0);
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d > MAX_EDGE && out.length / 2 < MAXP) {
      const parts = Math.min(Math.ceil(d / MAX_EDGE), 16);
      for (let k = 1; k < parts; k++) out.push(x0 + ((x1 - x0) * k) / parts, y0 + ((y1 - y0) * k) / parts);
    }
  }
  ink.pts = out;
}

/** A new pour's first spot: a small disc, laid on top of everything afloat. */
export function startPour(list: Ink[], x: number, y: number): void {
  const n = 40;
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push(x + Math.cos(a) * R0, y + Math.sin(a) * R0);
  }
  list.push({ pts });
}

/** The pour at (x, y) grows from radius a to b and pushes everything afloat outward. */
export function grow(list: Ink[], x: number, y: number, a: number, b: number): void {
  const k = b * b - a * a;
  if (k <= 0) return;
  for (const ink of list) {
    const p = ink.pts;
    for (let i = 0; i < p.length; i += 2) {
      const dx = p[i] - x;
      const dy = p[i + 1] - y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1e-12) d2 = 1e-12;
      const f = Math.sqrt(1 + k / d2);
      p[i] = x + dx * f;
      p[i + 1] = y + dy * f;
    }
    refine(ink);
  }
}

/** A whole pour, as a link replays it: fourteen even steps. */
export function pour(list: Ink[], x: number, y: number, r: number): void {
  startPour(list, x, y);
  for (let s = 0; s < POUR_STEPS; s++) pourStep(list, x, y, r, s);
}
function pourStep(list: Ink[], x: number, y: number, r: number, s: number): void {
  grow(list, x, y, R0 + ((r - R0) * s) / POUR_STEPS, R0 + ((r - R0) * (s + 1)) / POUR_STEPS);
}

/** One stretch of a pull, from a to b; `s` is how far the stick has come already. Returns the new s. */
export function pullSeg(list: Ink[], a: [number, number], b: [number, number], s: number): number {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 1e-9) return s;
  const steps = Math.ceil(len / STEP);
  const vx = (b[0] - a[0]) / steps;
  const vy = (b[1] - a[1]) / steps;
  const ds = len / steps;
  const g2 = GRIP * GRIP;
  const reach2 = (GRIP * 12) ** 2;
  for (let k = 0; k < steps; k++) {
    const qx = a[0] + vx * (k + 0.5);
    const qy = a[1] + vy * (k + 0.5);
    const k0 = HOLD / (1 + (s / FADE) ** 2);
    for (const ink of list) {
      const p = ink.pts;
      for (let j = 0; j < p.length; j += 2) {
        const dx = p[j] - qx;
        const dy = p[j + 1] - qy;
        const d2 = dx * dx + dy * dy;
        if (d2 > reach2) continue;
        const w = (k0 * g2) / (g2 + d2);
        p[j] += vx * w;
        p[j + 1] += vy * w;
      }
    }
    s += ds;
    if (k % 6 === 5) list.forEach(refine);
  }
  list.forEach(refine);
  return s;
}

export function pull(list: Ink[], path: [number, number][]): void {
  let s = 0;
  for (let i = 1; i < path.length; i++) s = pullSeg(list, path[i - 1], path[i], s);
}

/** How many small steps a cup takes to pour again (a pour is 14, a pull one per stretch). */
export function stepsOf(moves: Move[]): number {
  let n = 0;
  for (const m of moves) n += m.t === 'p' ? POUR_STEPS : Math.max(0, m.path.length - 1);
  return n;
}

/**
 * Pours a cup again, a small step at a time, for the friend who watches it made.
 * Call the returned function with how many steps to take; it says how many are left.
 * Taking them all at once gives exactly what `play` gives.
 */
export function replayer(list: Ink[], moves: Move[]): (n: number) => number {
  let mi = 0;
  let si = 0;
  let s = 0;
  let left = stepsOf(moves);
  return (n: number) => {
    while (n > 0 && mi < moves.length) {
      const m = moves[mi];
      if (m.t === 'p') {
        if (si === 0) startPour(list, m.x, m.y);
        pourStep(list, m.x, m.y, m.r, si);
        si++;
        n--;
        left--;
        if (si >= POUR_STEPS) {
          mi++;
          si = 0;
        }
      } else {
        if (si + 1 < m.path.length) {
          s = pullSeg(list, m.path[si], m.path[si + 1], s);
          si++;
          n--;
          left--;
        }
        if (si + 1 >= m.path.length) {
          mi++;
          si = 0;
          s = 0;
        }
      }
    }
    return mi >= moves.length ? 0 : left;
  };
}

/** The milk a list of moves makes. */
export function play(moves: Move[]): Ink[] {
  const list: Ink[] = [];
  replayer(list, moves)(Infinity);
  return list;
}

export const cloneInks = (list: Ink[]): Ink[] => list.map((k) => ({ pts: k.pts.slice() }));

// ── the hand: which moves get recorded ──

export function milkUsed(moves: Move[]): number {
  let u = 0;
  for (const m of moves) if (m.t === 'p') u += m.r * m.r;
  return u;
}
export const milkLeft = (moves: Move[]): number => Math.max(0, MILK - milkUsed(moves));
export const poursLeft = (moves: Move[]): number => Math.ceil(milkLeft(moves) / ONE_POUR - 0.25);
export const pullsOf = (moves: Move[]): number => moves.filter((m) => m.t === 'l').length;

/** A pour's radius after `t` seconds of holding: a fingertip at once, fast, then slowly to its cap. */
export function radiusAt(t: number, left = MILK): number {
  const u = Math.min(1, Math.max(0, t / POUR_SECONDS));
  const r = TAP + (R_MAX - TAP) * (1 - (1 - u) ** 3);
  return Math.min(r, Math.sqrt(Math.max(left, 0)));
}

function areaCentre(list: Ink[]): { x: number; y: number; a: number } {
  let A = 0;
  let X = 0;
  let Y = 0;
  for (const ink of list) {
    const p = ink.pts;
    const n = p.length / 2;
    let a = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const c = p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1];
      a += c;
      cx += (p[i * 2] + p[j * 2]) * c;
      cy += (p[i * 2 + 1] + p[j * 2 + 1]) * c;
    }
    if (Math.abs(a) < 1e-9) continue;
    const w = Math.abs(a / 2);
    A += w;
    X += (cx / (3 * a)) * w;
    Y += (cy / (3 * a)) * w;
  }
  return A ? { x: X / A, y: Y / A, a: A } : { x: 0.5, y: 0.5, a: 0 };
}

function nearMilk(list: Ink[], x: number, y: number): number {
  let best = Infinity;
  for (const ink of list) {
    const p = ink.pts;
    for (let i = 0; i < p.length; i += 2) {
      const d = (p[i] - x) ** 2 + (p[i + 1] - y) ** 2;
      if (d < best) best = d;
    }
    if (inside(p, x, y)) return 0;
  }
  return Math.sqrt(best);
}

function inside(p: number[], x: number, y: number): boolean {
  let c = false;
  const n = p.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const yi = p[i * 2 + 1];
    const yj = p[j * 2 + 1];
    if (yi > y !== yj > y && x < ((p[j * 2] - p[i * 2]) * (y - yi)) / (yj - yi) + p[i * 2]) c = !c;
  }
  return c;
}

/** Keeps a point on the coffee: milk can't land outside the rim. */
export function onCoffee(x: number, y: number, margin = TAP): [number, number] {
  const dx = x - 0.5;
  const dy = y - 0.5;
  const d = Math.hypot(dx, dy);
  const max = CUP - margin;
  if (d <= max) return [x, y];
  return [0.5 + (dx / d) * max, 0.5 + (dy / d) * max];
}

/**
 * Where a pour lands when the finger presses at (x, y). Milk finds milk: a pour that
 * starts within a thumb of milk already there slides three quarters of the way onto
 * its middle line, so two clumsy pours stack instead of lying side by side.
 */
export function aimPour(list: Ink[], x: number, y: number): [number, number] {
  let [ax, ay] = onCoffee(x, y);
  if (list.length && nearMilk(list, ax, ay) < THUMB) {
    const c = areaCentre(list);
    ax += (c.x - ax) * FIND;
    // …and lands on the milk, not beside it: a pour laid on a pour makes a ring of the
    // older one, a pour beside it only pushes it away, and that is two beans.
    const dx = c.x - ax;
    const dy = c.y - ay;
    const far = Math.hypot(dx, dy);
    if (far > 1e-6 && nearMilk(list, ax, ay) > 0) {
      let t = 0;
      while (t < far && nearMilk(list, ax + (dx / far) * t, ay + (dy / far) * t) > 0) t += 0.008;
      t = Math.min(far, t + ONTO);
      ax += (dx / far) * t;
      ay += (dy / far) * t;
    }
    [ax, ay] = onCoffee(ax, ay);
  }
  return [q(ax), q(ay)];
}

/**
 * Where the stick goes when the finger moves from `from` to (x, y). A pull that passes
 * near the milk's middle leans onto the line through it, along its own way of going;
 * a pull well to one side goes where the finger does.
 */
export function aimPull(list: Ink[], from: [number, number] | null, x: number, y: number, raw?: [number, number]): [number, number] {
  let ax = Math.min(1, Math.max(0, x));
  let ay = Math.min(1, Math.max(0, y));
  if (from && list.length) {
    const base = raw ?? from;
    const dx = ax - base[0];
    const dy = ay - base[1];
    const len = Math.hypot(dx, dy);
    if (len > 1e-6) {
      const c = areaCentre(list);
      const nx = -dy / len;
      const ny = dx / len;
      const off = (c.x - ax) * nx + (c.y - ay) * ny; // how far the middle is, across the stick's way
      const far = Math.abs(off);
      const w = far < THUMB ? 1 : far < THUMB * 2 ? 2 - far / THUMB : 0;
      ax += nx * off * STICK_FIND * w;
      ay += ny * off * STICK_FIND * w;
    }
  }
  return [q(ax), q(ay)];
}

// ── the link ──

const b36 = (v: number): string => Math.round(v * 1000).toString(36).padStart(2, '0');
const un36 = (s: string): number => parseInt(s, 36) / 1000;

function b64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64(code: string): string {
  const s = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/** Tidies a note: one line, no control characters, at most NOTE_MAX characters. */
export function cleanNote(text: string): string {
  // eslint-disable-next-line no-control-regex
  const one = text.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ');
  return Array.from(one).slice(0, NOTE_MAX).join('');
}

/** The `#` part of a cup's link (without the #). Its first letter is its version. */
export function encodeCup(cup: Cup): string {
  let s = 'a' + Math.max(0, Math.min(35, cup.special | 0)).toString(36);
  for (const m of cup.moves) {
    if (m.t === 'p') s += 'P' + b36(m.x) + b36(m.y) + b36(m.r);
    else s += 'L' + m.path.map(([x, y]) => b36(x) + b36(y)).join('');
  }
  const note = cleanNote(cup.note).trim();
  return note ? s + '.' + b64(note) : s;
}

/** Reads a link's `#` part. `null` for one that is broken or cut off: "this cup got spilt". */
export function decodeCup(hash: string): Cup | null {
  try {
    const h = hash.replace(/^#/, '');
    if (!/^a[0-9a-z]/.test(h)) return null;
    const dot = h.indexOf('.');
    const body = dot < 0 ? h.slice(2) : h.slice(2, dot);
    const note = dot < 0 ? '' : cleanNote(unb64(h.slice(dot + 1))).trim();
    if (!/^([PL][0-9a-z]*)*$/.test(body)) return null;
    const moves: Move[] = [];
    let milk = 0;
    for (const part of body.match(/[PL][0-9a-z]*/g) ?? []) {
      const d = part.slice(1);
      if (part[0] === 'P') {
        if (d.length !== 6) return null;
        const [x, y, r] = [un36(d.slice(0, 2)), un36(d.slice(2, 4)), un36(d.slice(4, 6))];
        if (!(x <= 1 && y <= 1 && r > 0 && r <= R_MAX + 0.001)) return null;
        milk += r * r;
        moves.push({ t: 'p', x, y, r });
      } else {
        if (d.length % 4 || d.length < 8 || d.length > MAX_PULL_POINTS * 4) return null;
        const path: [number, number][] = [];
        for (let i = 0; i < d.length; i += 4) {
          const x = un36(d.slice(i, i + 2));
          const y = un36(d.slice(i + 2, i + 4));
          if (!(x <= 1 && y <= 1)) return null;
          path.push([x, y]);
        }
        moves.push({ t: 'l', path });
      }
    }
    if (!moves.length || moves.length > 40 || milk > MILK * 1.5 || pullsOf(moves) > MAX_PULLS * 2) return null;
    return { special: parseInt(h[1], 36), moves, note };
  } catch {
    return null;
  }
}

// ── the cups of the week ──

export const SPECIALS = ['flat white', 'matcha', 'cocoa', 'strawberry milk', 'chai', 'black sesame', 'caramel'] as const;
/** The cup of a day, the same for everyone: the UTC day's number picks it. */
export const specialOn = (ms: number): number => (((Math.floor(ms / 86400000) + 3) % 7) + 7) % 7;

// ── what a script can count: is this "a cup someone would send"? ──

export interface Count {
  whole: number;
  even: number;
  cut: number;
  fill: number;
  send: boolean;
}

/** One whole shape, even on both sides of its own middle, not cut in two, not too little or too much. */
export function countCup(list: Ink[]): Count {
  const N = 96;
  const m = new Uint8Array(N * N);
  for (const ink of list) {
    const p = ink.pts;
    const n = p.length / 2;
    const rows: number[][] = Array.from({ length: N }, () => []);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      let x0 = p[i * 2] * N;
      let y0 = p[i * 2 + 1] * N;
      let x1 = p[j * 2] * N;
      let y1 = p[j * 2 + 1] * N;
      if (y0 > y1) [x0, y0, x1, y1] = [x1, y1, x0, y0];
      for (let r = Math.max(0, Math.ceil(y0 - 0.5)); r < N && r + 0.5 < y1; r++) {
        rows[r].push(x0 + ((x1 - x0) * (r + 0.5 - y0)) / (y1 - y0));
      }
    }
    for (let r = 0; r < N; r++) {
      const xs = rows[r].sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x < N && x + 0.5 < xs[k + 1]; x++) {
          if (Math.hypot((x + 0.5) / N - 0.5, (r + 0.5) / N - 0.5) <= CUP) m[r * N + x] = 1;
        }
      }
    }
  }
  let n = 0;
  let sx = 0;
  for (let i = 0; i < N * N; i++) {
    if (m[i]) {
      n++;
      sx += i % N;
    }
  }
  if (!n) return { whole: 0, even: 0, cut: 1, fill: 0, send: false };
  const seen = new Uint8Array(N * N);
  let best = 0;
  for (let i = 0; i < N * N; i++) {
    if (!m[i] || seen[i]) continue;
    const stack = [i];
    let size = 0;
    seen[i] = 1;
    while (stack.length) {
      const j = stack.pop()!;
      size++;
      const x = j % N;
      const y = (j / N) | 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + a;
        const Y = y + b;
        if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
        const t = Y * N + X;
        if (m[t] && !seen[t]) {
          seen[t] = 1;
          stack.push(t);
        }
      }
    }
    if (size > best) best = size;
  }
  const mx = Math.round(sx / n);
  let inter = 0;
  let uni = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const a = m[y * N + x];
      const X = 2 * mx - x;
      const b = X >= 0 && X < N ? m[y * N + X] : 0;
      if (a && b) inter++;
      if (a || b) uni++;
    }
  }
  let rowsIn = 0;
  let rowsCut = 0;
  for (let y = 0; y < N; y++) {
    let a = -1;
    let b = -1;
    for (let x = 0; x < N; x++) {
      if (m[y * N + x]) {
        if (a < 0) a = x;
        b = x;
      }
    }
    if (a < 0) continue;
    rowsIn++;
    for (let x = a; x <= b; x++) {
      if (!m[y * N + x]) {
        rowsCut++;
        break;
      }
    }
  }
  const whole = best / n;
  const even = inter / uni;
  const cut = rowsCut / rowsIn;
  const fill = n / (Math.PI * (CUP * N) ** 2);
  return { whole, even, cut, fill, send: whole >= 0.9 && even >= 0.7 && cut <= 0.45 && fill >= 0.08 && fill <= 0.5 };
}

// ── stand-in players: what a hand does, before the page helps it ──

export type Gesture = { t: 'hold'; x: number; y: number; r: number } | { t: 'drag'; path: [number, number][] };

const line = (x0: number, y0: number, x1: number, y1: number, n = 16): [number, number][] =>
  Array.from({ length: n + 1 }, (_, k) => [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n] as [number, number]);

/** The brief's stand-ins, as gestures. `clumsy` and `clumsy2` and `random` take a seed 1..5. */
export function standIn(kind: string, seed = 1): Gesture[] {
  const g: Gesture[] = [];
  const hold = (x: number, y: number, r: number) => g.push({ t: 'hold', x, y, r });
  if (kind === 'heart') {
    hold(0.5, 0.47, 0.17);
    g.push({ t: 'drag', path: line(0.5, 0.16, 0.5, 0.84) });
  } else if (kind === 'tulip') {
    hold(0.5, 0.43, 0.15);
    hold(0.5, 0.52, 0.125);
    hold(0.5, 0.6, 0.1);
    g.push({ t: 'drag', path: line(0.5, 0.86, 0.5, 0.14) });
  } else if (kind === 'tulip5') {
    hold(0.5, 0.38, 0.13);
    hold(0.5, 0.46, 0.115);
    hold(0.5, 0.54, 0.1);
    hold(0.5, 0.62, 0.085);
    hold(0.5, 0.69, 0.06);
    g.push({ t: 'drag', path: line(0.5, 0.88, 0.5, 0.12) });
  } else if (kind === 'rosetta') {
    hold(0.5, 0.3, 0.09);
    hold(0.5, 0.4, 0.09);
    hold(0.5, 0.5, 0.085);
    hold(0.5, 0.6, 0.08);
    hold(0.5, 0.69, 0.07);
    g.push({ t: 'drag', path: line(0.5, 0.9, 0.5, 0.1) });
  } else if (kind === 'clumsy') {
    const r = rng(seed * 7919 + 6);
    const off = () => r() * 2 - 1;
    hold(0.5 + off() * 0.15 * CUP, 0.5 + off() * 0.15 * CUP, ((0.08 + r() * 0.08) / 0.45) * CUP * 1.6);
    const x0 = 0.5 + off() * 0.12 * CUP;
    const x1 = 0.5 + off() * 0.12 * CUP;
    const ph = r() * 6;
    const pts: [number, number][] = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16;
      pts.push([x0 + (x1 - x0) * u + Math.sin(u * 7 + ph) * 0.05 * CUP, 0.5 - 0.7 * CUP + u * 1.45 * CUP]);
    }
    g.push({ t: 'drag', path: pts });
  } else if (kind === 'clumsy2') {
    const r = rng(seed * 104729 + 3);
    const off = () => r() * 2 - 1;
    hold(0.5 + off() * 0.1, 0.44 + off() * 0.06, 0.1 + r() * 0.05);
    hold(0.5 + off() * 0.1, 0.56 + off() * 0.06, 0.08 + r() * 0.05);
    const x0 = 0.5 + off() * 0.06;
    const x1 = 0.5 + off() * 0.06;
    const ph = r() * 6;
    const pts: [number, number][] = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16;
      pts.push([x0 + (x1 - x0) * u + Math.sin(u * 7 + ph) * 0.02, 0.84 - u * 0.68]);
    }
    g.push({ t: 'drag', path: pts });
  } else if (kind === 'random') {
    const r = rng(seed * 31337 + 1);
    const pt = (): [number, number] => [0.5 + (r() * 2 - 1) * 0.36, 0.5 + (r() * 2 - 1) * 0.36];
    for (let i = 0; i < 6; i++) {
      if (r() < 0.5) {
        const [x, y] = pt();
        hold(x, y, 0.04 + r() * 0.1);
      } else {
        const a = pt();
        const b = pt();
        g.push({ t: 'drag', path: line(a[0], a[1], b[0], b[1]) });
      }
    }
  }
  return g;
}

/**
 * Turns gestures into the moves the page would record. With `help`, the hand's helpers
 * are on (milk finds milk, the stick leans onto the middle, the milk runs out), as in
 * the app; without, every gesture lands where the finger put it, as in the prototype.
 */
export function handToMoves(gestures: Gesture[], help = true): Move[] {
  const moves: Move[] = [];
  const list: Ink[] = [];
  for (const g of gestures) {
    if (g.t === 'hold') {
      const left = milkLeft(moves);
      if (help && left < TAP * TAP * 0.5) continue;
      const [x, y] = help ? aimPour(list, g.x, g.y) : [q(g.x), q(g.y)];
      const r = q(help ? Math.max(Math.min(g.r, Math.sqrt(left)), Math.min(TAP, Math.sqrt(left))) : g.r);
      moves.push({ t: 'p', x, y, r });
      pour(list, x, y, r);
    } else {
      if (!list.length) continue;
      const path: [number, number][] = [];
      let s = 0;
      for (let i = 0; i < g.path.length; i++) {
        const raw = g.path[i];
        const p: [number, number] = help ? aimPull(list, path[path.length - 1] ?? null, raw[0], raw[1], g.path[i - 1]) : [q(raw[0]), q(raw[1])];
        if (path.length) s = pullSeg(list, path[path.length - 1], p, s);
        path.push(p);
      }
      moves.push({ t: 'l', path });
    }
  }
  return moves;
}
