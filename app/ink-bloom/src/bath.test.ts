import { describe, expect, it } from 'vitest';
import { areaOf, drop, likeness, newBath, paint, play, stroke, type Move } from './bath';
import { MOTIFS, motifOf } from './motifs';

/** A hand that lands each drop and each end of a stroke up to `amount / 2` off, and drops a little big or small. */
function hand(moves: Move[], seed: number, amount: number): Move[] {
  let a = seed;
  const r = () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648 - 0.5;
  };
  return moves.map((m) =>
    m.t === 'drop'
      ? { ...m, x: m.x + r() * amount, y: m.y + r() * amount, r: m.r * (1 + r() * amount * 2) }
      : { ...m, path: m.path.map(([x, y]) => [x + r() * amount, y + r() * amount] as [number, number]) },
  );
}

describe('the bath', () => {
  it('a drop pushes older ink into a ring and keeps its area', () => {
    const bath = newBath();
    drop(bath, 0.5, 0.5, 0.2, 0);
    drop(bath, 0.5, 0.5, 0.13, 1);
    const outer = areaOf(bath.inks[0].pts);
    const inner = areaOf(bath.inks[1].pts);
    expect(inner).toBeCloseTo(Math.PI * 0.13 ** 2, 3);
    expect((outer - inner) / (Math.PI * 0.2 ** 2)).toBeCloseTo(1, 2);
  });

  it('a drop beside older ink dents it without changing its area', () => {
    const bath = newBath();
    drop(bath, 0.4, 0.5, 0.15, 0);
    const before = areaOf(bath.inks[0].pts);
    drop(bath, 0.62, 0.5, 0.1, 2);
    expect(areaOf(bath.inks[0].pts) / before).toBeCloseTo(1, 2);
  });

  it('the needle moves ink near it and leaves far ink alone', () => {
    const bath = newBath();
    drop(bath, 0.15, 0.15, 0.08, 0);
    drop(bath, 0.7, 0.5, 0.12, 1);
    const far = bath.inks[0].pts.slice();
    stroke(bath, [
      [0.7, 0.3],
      [0.7, 0.75],
    ]);
    const moved = Math.max(...far.map((v, i) => Math.abs(v - bath.inks[0].pts[i])));
    expect(moved).toBeLessThan(0.01);
    // The drop it went through is no longer a circle: its lowest point was pulled down.
    const ys = bath.inks[1].pts.filter((_, i) => i % 2 === 1);
    expect(Math.max(...ys)).toBeGreaterThan(0.5 + 0.12 + 0.05);
  });

  it('a stroke through a drop keeps its area roughly', () => {
    const bath = play(motifOf('heart').moves);
    expect(areaOf(bath.inks[0].pts) / (Math.PI * 0.17 ** 2)).toBeGreaterThan(0.85);
    expect(areaOf(bath.inks[0].pts) / (Math.PI * 0.17 ** 2)).toBeLessThan(1.15);
  });

  it('is the same every time (no randomness)', () => {
    for (const m of MOTIFS) expect(play(m.moves).inks).toEqual(play(m.moves).inks);
  });

  it('paints the ink on top', () => {
    const g = paint(play(motifOf('rings').moves), 20);
    expect(g[10 * 20 + 10]).toBe(2); // the inner drop, colour 1
    expect(g[10 * 20 + 6]).toBe(1); // the ring, colour 0
    expect(g[0]).toBe(0); // paper
  });
});

describe('the cards', () => {
  const prints = MOTIFS.map((m) => play(m.moves));

  it('every card matches itself', () => {
    prints.forEach((p) => expect(likeness(p, p)).toBe(100));
  });

  it('no two cards look alike', () => {
    for (let i = 0; i < prints.length; i++)
      for (let j = 0; j < prints.length; j++) if (i !== j) expect(likeness(prints[i], prints[j])).toBeLessThan(40);
  });

  // A steady hand: each drop and each end of a stroke up to 1% of the paper off, drops 2% big or small.
  const steady = (m: (typeof MOTIFS)[number], i: number) =>
    [1, 2, 3].map((s) => likeness(prints[i], play(hand(m.moves, s * 31 + i, 0.02))));

  it('a plain drop is not a heart: the stroke is what scores', () => {
    const i = MOTIFS.findIndex((m) => m.id === 'heart');
    const plain = likeness(prints[i], play([MOTIFS[i].moves[0]]));
    const hearts = steady(MOTIFS[i], i);
    expect(plain).toBeLessThan(65);
    expect(hearts.reduce((a, b) => a + b) / 3).toBeGreaterThanOrEqual(80);
  });

  it('a steady hand makes every card well', () => {
    const all: number[] = [];
    MOTIFS.forEach((m, i) => {
      const scores = steady(m, i);
      expect(Math.min(...scores), m.id).toBeGreaterThanOrEqual(55);
      all.push(...scores);
    });
    expect(all.reduce((a, b) => a + b) / all.length).toBeGreaterThanOrEqual(75);
  });

  it('a shaky hand scores lower than a steady one', () => {
    const heart = motifOf('heart');
    const card = play(heart.moves);
    const steady = likeness(card, play(hand(heart.moves, 5, 0.02)));
    const shaky = likeness(card, play(hand(heart.moves, 5, 0.1)));
    expect(steady).toBeGreaterThan(shaky);
  });

  it('every card fits on the paper and uses one to seven moves', () => {
    for (const m of MOTIFS) {
      expect(m.moves.length).toBeGreaterThan(0);
      expect(m.moves.length).toBeLessThanOrEqual(7);
      const g = paint(play(m.moves), 40);
      for (let k = 0; k < 40; k++) {
        expect(g[k], `${m.id} top`).toBe(0);
        expect(g[39 * 40 + k], `${m.id} bottom`).toBe(0);
        expect(g[k * 40], `${m.id} left`).toBe(0);
        expect(g[k * 40 + 39], `${m.id} right`).toBe(0);
      }
    }
  });
});
