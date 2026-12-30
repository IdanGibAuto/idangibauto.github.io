import { describe, expect, it } from 'vitest';
import {
  CUP,
  MILK,
  TAP,
  aimPour,
  cleanNote,
  countCup,
  decodeCup,
  encodeCup,
  handToMoves,
  milkLeft,
  play,
  pour,
  radiusAt,
  replayer,
  specialOn,
  standIn,
  stepsOf,
  type Ink,
  type Move,
} from './latte';

const sent = (kind: string, help: boolean) =>
  [1, 2, 3, 4, 5].filter((seed) => countCup(play(handToMoves(standIn(kind, seed), help))).send).length;

describe('the milk', () => {
  it('a pour keeps its area and pushes an older pour outward into a ring', () => {
    const list: Ink[] = [];
    pour(list, 0.5, 0.45, 0.12);
    const before = countCup(list).fill;
    pour(list, 0.5, 0.52, 0.1);
    const after = countCup(list).fill;
    // the two pours' areas add up: nothing is covered, the first is pushed aside
    const one = (0.12 * 0.12) / (CUP * CUP);
    const two = (0.12 * 0.12 + 0.1 * 0.1) / (CUP * CUP);
    expect(before).toBeCloseTo(one, 1);
    expect(after).toBeCloseTo(two, 1);
  });

  it('the same moves always make the same cup', () => {
    const moves = handToMoves(standIn('tulip'));
    expect(play(moves)).toEqual(play(moves));
  });

  it('a cup poured again step by step is the cup poured at once', () => {
    const moves = handToMoves(standIn('clumsy2', 2));
    const list: Ink[] = [];
    const step = replayer(list, moves);
    let left = stepsOf(moves);
    let guard = 0;
    while (left > 0 && guard++ < 1000) left = step(3);
    expect(list).toEqual(play(moves));
  });
});

describe('a cup someone would send', () => {
  it('a heart, a tulip, five pours and a rosetta all count', () => {
    for (const kind of ['heart', 'tulip', 'tulip5', 'rosetta']) {
      expect(countCup(play(handToMoves(standIn(kind)))).send, kind).toBe(true);
    }
  });

  it('the clumsy stand-in: five of five', () => {
    expect(sent('clumsy', true)).toBe(5);
  });

  it('the clumsier stand-in (two pours a thumb apart): at least four of five with the hand helped, where it was two', () => {
    expect(sent('clumsy2', true)).toBeGreaterThanOrEqual(4);
    expect(sent('clumsy2', false)).toBeLessThanOrEqual(3);
  });

  it('nothing in the cup does not count', () => {
    expect(countCup([]).send).toBe(false);
  });
});

describe('the hand', () => {
  it('a tap is never nothing, and a pour grows to its cap', () => {
    expect(radiusAt(0)).toBeGreaterThanOrEqual(TAP);
    expect(radiusAt(0.3)).toBeGreaterThan(0.09);
    expect(radiusAt(9)).toBeCloseTo(0.17, 5);
  });

  it('the milk runs out', () => {
    const moves: Move[] = [];
    for (let i = 0; i < 12; i++) {
      const r = radiusAt(9, milkLeft(moves));
      if (r < 0.01) break;
      moves.push({ t: 'p', x: 0.5, y: 0.5, r });
    }
    expect(moves.length).toBeLessThan(6);
    expect(milkLeft(moves)).toBeLessThan(MILK * 0.02);
  });

  it('milk finds milk: a pour beside a pour slides onto its middle line', () => {
    const list: Ink[] = [];
    pour(list, 0.5, 0.44, 0.12);
    // a finger a thumb to the side and just below the first pour: three quarters of the
    // way onto its middle line, and onto the milk itself, not beside it
    const [x, y] = aimPour(list, 0.62, 0.56);
    expect(Math.abs(x - 0.5)).toBeLessThan(0.035);
    expect(Math.hypot(x - 0.5, y - 0.44)).toBeLessThan(0.12);
    expect(y).toBeGreaterThan(0.5);
    // far from any milk, a pour stays where the finger put it
    const small: Ink[] = [];
    pour(small, 0.3, 0.3, 0.05);
    expect(aimPour(small, 0.7, 0.7)).toEqual([0.7, 0.7]);
  });

  it('milk never lands outside the rim', () => {
    const [x, y] = aimPour([], 0.99, 0.5);
    expect(Math.hypot(x - 0.5, y - 0.5)).toBeLessThanOrEqual(CUP - TAP + 0.001);
  });
});

describe('the link', () => {
  it('carries the cup, its note and its day, and gives them back exactly', () => {
    const moves = handToMoves(standIn('clumsy2', 4));
    const cup = { special: 3, moves, note: 'good luck today ☕ בהצלחה' };
    const code = encodeCup(cup);
    expect(code).toMatch(/^a3[PL0-9a-z]+\.[A-Za-z0-9_-]+$/);
    expect(decodeCup('#' + code)).toEqual(cup);
    expect(play(decodeCup(code)!.moves)).toEqual(play(moves));
  });

  it('a cup with no note has no dot', () => {
    const cup = { special: 0, moves: handToMoves(standIn('heart')), note: '' };
    expect(encodeCup(cup)).not.toContain('.');
    expect(decodeCup(encodeCup(cup))).toEqual(cup);
  });

  it('a heart is a short link', () => {
    expect(encodeCup({ special: 0, moves: handToMoves(standIn('heart')), note: 'good morning' }).length).toBeLessThan(120);
  });

  it('a broken, cut-off or foreign link is a spilt cup, never an error', () => {
    const code = encodeCup({ special: 0, moves: handToMoves(standIn('tulip')), note: 'hi' });
    for (const bad of ['', '#', 'zz', 'a', 'a0', 'a0P12', code.slice(0, 7), 'a0Xabc', 'b0P0d0d05', 'a0P0d0d05.%%%', 'a0Pzzzzzz']) {
      expect(decodeCup(bad), bad).toBeNull();
    }
  });

  it('a note is one short line', () => {
    expect(cleanNote('a\nb\tc')).toBe('a b c');
    expect(Array.from(cleanNote('x'.repeat(90))).length).toBe(40);
  });
});

describe('the cups of the week', () => {
  it('each day has one, the same for everyone, and tomorrow has another', () => {
    const day = Date.UTC(2027, 0, 1);
    expect(specialOn(day)).toBe(specialOn(day + 86399999));
    expect(specialOn(day + 86400000)).toBe((specialOn(day) + 1) % 7);
  });
});
