import { describe, expect, it } from 'vitest';
import {
  CLIPPERS, CUSTOMERS_A_DAY, FACE, N, REACH, SHAPES,
  barber, coatEdge, coatOf, cut, cutStroke, dayOf, decodeDay, encodeDay, mirror, moodOf, shed, shapeOf, targetOf, tipFor,
} from './chair';
import { EN } from './words/en';

const count = (g: Uint8Array) => g.reduce((n, c) => n + c, 0);
const at = (i: number) => (i + 0.5) / N;
const customer = (shape: string, seed = 7) => ({ seed, name: 'Mop', shape, seconds: 20, coat: 0 });

describe('the shapes on the cards', () => {
  it.each(SHAPES.map((s) => [s.id, s] as const))('%s holds the face and stays inside every coat', (_, shape) => {
    const g = targetOf(shape);
    let furthest = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(at(i) - FACE.x, at(j) - FACE.y);
        if (d <= FACE.r) expect(g[j * N + i], `face cell ${i},${j}`).toBe(1);
        if (g[j * N + i]) furthest = Math.max(furthest, d);
      }
    }
    expect(furthest).toBeLessThanOrEqual(REACH);
    const share = count(g) / (N * N);
    expect(share).toBeGreaterThan(0.12);
    expect(share).toBeLessThan(0.3);
  });

  it('is one piece, so a perfect cut is possible', () => {
    for (const shape of SHAPES) {
      const g = targetOf(shape);
      const before = count(g);
      expect(shed(g), shape.id).toEqual([]);
      expect(count(g)).toBe(before);
    }
  });

  it('has enough of each level for a day without a repeat', () => {
    const levels = SHAPES.map((s) => s.level);
    expect(levels.filter((l) => l === 'easy').length).toBeGreaterThanOrEqual(2);
    expect(levels.filter((l) => l === 'medium').length).toBeGreaterThanOrEqual(3);
    expect(levels.filter((l) => l === 'hard').length).toBeGreaterThanOrEqual(3);
    expect(new Set(SHAPES.map((s) => s.id)).size).toBe(SHAPES.length);
  });
});

describe('the coat', () => {
  it('belongs to its seed and covers every shape', () => {
    expect(coatOf(3)).toEqual(coatOf(3));
    expect(coatOf(3)).not.toEqual(coatOf(4));
    for (const seed of [1, 2, 99, 123456]) {
      const edge = coatEdge(seed);
      for (let a = 0; a < 6.3; a += 0.05) {
        expect(edge(a)).toBeGreaterThan(REACH);
        expect(edge(a)).toBeLessThan(0.49);
      }
    }
  });

  it('starts well short of any shape, so the first look in the mirror is a mess', () => {
    for (const shape of SHAPES) {
      const v = mirror(coatOf(11), targetOf(shape));
      expect(v.percent, shape.id).toBeLessThan(55);
      expect(v.bald).toBe(0);
    }
  });
});

describe('the clippers', () => {
  it('clear a disc of fur', () => {
    const g = coatOf(5);
    const before = count(g);
    const cleared = cut(g, 0.5, 0.2);
    expect(cleared).toBeGreaterThan(30);
    expect(count(g)).toBe(before - cleared);
    expect(cut(g, 0.5, 0.2)).toBe(0);
  });

  it('never cut the face', () => {
    const g = coatOf(5);
    for (let a = 0; a < 6.3; a += 0.2) cutStroke(g, FACE.x, FACE.y, FACE.x + Math.cos(a) * 0.1, FACE.y + Math.sin(a) * 0.1, 0.1);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        if (Math.hypot(at(i) - FACE.x, at(j) - FACE.y) <= FACE.r) expect(g[j * N + i]).toBe(1);
      }
    }
  });

  it('leave no gaps along a fast stroke', () => {
    const g = coatOf(5);
    cutStroke(g, 0.1, 0.25, 0.9, 0.25);
    for (let i = 12; i < N - 12; i++) expect(g[Math.floor(0.25 * N) * N + i]).toBe(0);
  });
});

describe('fur that is cut loose', () => {
  it('stays while it is still joined to the face', () => {
    const g = coatOf(5);
    cutStroke(g, 0.1, 0.2, 0.6, 0.2);
    expect(shed(g)).toEqual([]);
  });

  it('falls in one piece once the cut goes all the way round', () => {
    const g = coatOf(5);
    const before = count(g);
    const R = 0.25;
    let last: [number, number] = [FACE.x + R, FACE.y];
    for (let s = 1; s <= 90; s++) {
      const a = (s / 90) * Math.PI * 2;
      const p: [number, number] = [FACE.x + Math.cos(a) * R, FACE.y + Math.sin(a) * R];
      cutStroke(g, last[0], last[1], p[0], p[1]);
      last = p;
    }
    const tufts = shed(g);
    expect(tufts.length).toBe(1);
    expect(tufts[0].cells).toBeGreaterThan(before * 0.4);
    expect(tufts[0].right - tufts[0].left).toBeGreaterThan(0.7);
    // What is left is the disc inside the cut.
    const left = count(g);
    const disc = Math.PI * (R - CLIPPERS) ** 2 * N * N;
    expect(left).toBeGreaterThan(disc * 0.9);
    expect(left).toBeLessThan(disc * 1.1);
    expect(shed(g)).toEqual([]);
  });

  it('falls as several tufts, biggest first', () => {
    const g = coatOf(5);
    cutStroke(g, 0, 0.2, 1, 0.2);
    cutStroke(g, 0, 0.85, 1, 0.85);
    const tufts = shed(g);
    expect(tufts.length).toBe(2);
    expect(tufts[0].cells).toBeGreaterThanOrEqual(tufts[1].cells);
  });
});

describe('the mirror', () => {
  it('says 100 for the shape itself', () => {
    for (const shape of SHAPES) {
      const t = targetOf(shape);
      expect(mirror(t.slice(), t)).toEqual({ percent: 100, shaggy: 0, bald: 0 });
    }
  });

  it('tells too shaggy from too short', () => {
    const t = targetOf(shapeOf('square'));
    const shaggy = mirror(targetOf(shapeOf('circle')), targetOf(shapeOf('diamond')));
    expect(shaggy.shaggy).toBeGreaterThan(0);
    const short = t.slice();
    cutStroke(short, 0.2, 0.3, 0.8, 0.3, 0.06);
    const v = mirror(short, t);
    expect(v.bald).toBeGreaterThan(0.1);
    expect(v.shaggy).toBe(0);
    expect(v.percent).toBeLessThan(90);
    expect(moodOf(v)).toBe('bald');
  });

  it('tips more for a better cut, and has words for every cut', () => {
    let last = 0;
    for (let p = 0; p <= 100; p++) {
      expect(tipFor(p)).toBeGreaterThanOrEqual(last);
      last = tipFor(p);
      expect(EN.moods[moodOf({ percent: p, shaggy: 0.2, bald: 0 })].length).toBeGreaterThan(5);
    }
    expect(tipFor(0)).toBe(0);
    expect(tipFor(100)).toBe(5);
  });
});

describe('a day at the chair', () => {
  it('is the same five customers for everyone with the seed, easy first', () => {
    expect(dayOf(42)).toEqual(dayOf(42));
    expect(dayOf(42)).not.toEqual(dayOf(43));
    for (const seed of [0, 1, 42, 0xffffffff, 123456789]) {
      const day = dayOf(seed);
      expect(day.length).toBe(CUSTOMERS_A_DAY);
      expect(new Set(day.map((c) => c.shape)).size).toBe(CUSTOMERS_A_DAY);
      expect(new Set(day.map((c) => c.name)).size).toBe(CUSTOMERS_A_DAY);
      expect(shapeOf(day[0].shape).level).toBe('easy');
      expect(shapeOf(day[4].shape).level).toBe('hard');
      for (const c of day) {
        expect(c.seconds).toBeGreaterThanOrEqual(12);
        expect(c.coat).toBeGreaterThanOrEqual(0);
        expect(c.coat).toBeLessThan(6);
      }
    }
  });
});

describe('the link', () => {
  it('carries a day to play, or a finished day to beat', () => {
    expect(decodeDay('#' + encodeDay(123456))).toEqual({ seed: 123456, percents: [] });
    expect(decodeDay(encodeDay(0xffffffff, [100, 0, 83, 47.4, 99]))).toEqual({ seed: 0xffffffff, percents: [100, 0, 83, 47, 99] });
    expect(encodeDay(5, [91, 88, 70, 64, 55]).length).toBeLessThan(20);
  });

  it('refuses anything else', () => {
    for (const bad of ['', '#', '#hello world', '#12.345', '#12.zzzzzzzzzz', '#zzzzzzzz', '#1.0000000000.1', '#<script>']) {
      expect(decodeDay(bad), bad).toBeNull();
    }
  });
});

describe('a stand-in barber, to size the rounds', () => {
  const results = SHAPES.map((shape) => ({
    shape,
    perfect: barber(customer(shape.id), { wobble: 0, margin: 0.004 }),
    steady: barber(customer(shape.id, 21), { wobble: 0.03, margin: 0.012, seed: 3 }),
    shaky: barber(customer(shape.id, 33), { wobble: 0.09, margin: 0.02, seed: 5 }),
  }));

  it('a perfect hand gets a top tip on every shape', () => {
    for (const r of results) expect(r.perfect.verdict.percent, r.shape.id).toBeGreaterThanOrEqual(85);
  });

  it('a steady hand does well and a shaky one still gets something', () => {
    for (const r of results) {
      expect(r.steady.verdict.percent, r.shape.id).toBeGreaterThanOrEqual(62);
      expect(r.shaky.verdict.percent, r.shape.id).toBeGreaterThanOrEqual(35);
      expect(r.shaky.verdict.percent, r.shape.id).toBeLessThan(r.perfect.verdict.percent);
    }
  });

  it('once round the shape fits in the time in the chair', () => {
    // A hand moves the clippers about one unit a second; the shortest customer gives 12 seconds, twice round and more.
    for (const r of results) expect(r.perfect.travelled, r.shape.id).toBeLessThan(6);
  });

  it('prints the sizing (for the journal)', () => {
    console.log(results.map((r) => `${r.shape.id}: perfect ${r.perfect.verdict.percent}, steady ${r.steady.verdict.percent}, shaky ${r.shaky.verdict.percent}, once round ${r.perfect.travelled.toFixed(1)}`).join('\n'));
  });
});
