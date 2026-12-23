import { describe, expect, it } from 'vitest';
import { TICKS_PER_SECOND, drover, pathAt, type Vec } from './flock';
import {
  DOG_SPEED,
  MAX_DOGS,
  ROUND_SECONDS,
  ROUND_TICKS,
  createRound,
  decodePack,
  encodePack,
  DEMO_FIELDS,
  KIND_FIELDS,
  firstField,
  kindField,
  goalFor,
  SHEEP,
  newPack,
  nextPack,
  replayScore,
  scoreOf,
  secondsLeft,
  startPlace,
  tickRound,
  type Pack,
  type Round,
} from './game';
import { demoTick } from './view';

/** Plays a whole round with the stand-in player from flock.ts driving the live dog. */
function play(pack: Pack, lane: [number, number] = [0, 1]): Round {
  const round = createRound(pack);
  let dog: Vec = startPlace();
  while (!round.over) {
    dog = drover(round.flock, dog, lane);
    tickRound(round, dog);
  }
  return round;
}

describe('a round', () => {
  it('lasts 30 seconds and then stops', () => {
    const round = createRound(newPack(3));
    expect(secondsLeft(round)).toBe(ROUND_SECONDS);
    for (let t = 0; t < ROUND_TICKS - 1; t++) tickRound(round, { x: 500, y: 900 });
    expect(round.over).toBe(false);
    expect(secondsLeft(round)).toBe(1);
    tickRound(round, { x: 500, y: 900 });
    expect(round.over).toBe(true);
    expect(secondsLeft(round)).toBe(0);
    const before = Array.from(round.flock.pos);
    tickRound(round, { x: 100, y: 100 });
    expect(round.tick).toBe(ROUND_TICKS);
    expect(Array.from(round.flock.pos)).toEqual(before);
  });

  it('starts with one dog, at the bottom of the field, and keeps it inside the field', () => {
    const round = createRound(newPack(3));
    expect(round.dog).toEqual(startPlace());
    expect(scoreOf(round)).toMatchObject({ home: 0, sheep: 100, dogs: 1, allHomeAt: null });
    // It runs toward the pointer at a dog's speed, not in one jump, and stops at the field's edge.
    tickRound(round, { x: -50, y: 5000 });
    expect(Math.hypot(round.dog!.x - startPlace().x, round.dog!.y - startPlace().y)).toBeLessThan(DOG_SPEED + 1);
    for (let t = 0; t < 120; t++) tickRound(round, { x: -50, y: 5000 });
    expect(round.dog).toEqual({ x: 0, y: 1000 });
  });

  it('adds the run to the pack, so the next round has one more dog, where the first really was', () => {
    const first = play(newPack(3), [0, 0.5]);
    const pack = nextPack(first);
    expect(pack.paths).toHaveLength(1);
    expect(pack.paths[0].length).toBe((ROUND_SECONDS * 10 + 1) * 2);

    const second = createRound(pack);
    expect(scoreOf(second).dogs).toBe(2);
    for (let t = 0; t < 5 * TICKS_PER_SECOND; t++) tickRound(second, { x: 900, y: 900 });
    // After a tick the ghost holds its place at the tick just played.
    expect(second.ghosts[0]).toEqual(pathAt(pack.paths[0], second.tick - 1));
  });

  it('replays a kept run exactly as it was played: the pack alone does what the dog did', () => {
    const first = play(newPack(3));
    expect(replayScore(nextPack(first))).toMatchObject({ home: scoreOf(first).home, dogs: 1 });
    expect(scoreOf(first).home).toBeGreaterThan(5);
  });

  it('gets more sheep home with the earlier dog beside a new one', () => {
    const first = play(newPack(3), [0, 0.5]);
    const second = play(nextPack(first), [0.5, 1]);
    expect(scoreOf(second).home).toBeGreaterThan(scoreOf(first).home);
    expect(nextPack(second).paths).toHaveLength(2);
  });

  it('gives the same result for the same seed, the same pack and the same dog', () => {
    const pack = nextPack(play(newPack(9), [0, 0.5]));
    const a = play(pack, [0.5, 1]);
    const b = play(pack, [0.5, 1]);
    expect(Array.from(a.flock.pos)).toEqual(Array.from(b.flock.pos));
    expect(scoreOf(a)).toEqual(scoreOf(b));
    expect(Array.from(nextPack(a).paths[1])).toEqual(Array.from(nextPack(b).paths[1]));
  });

  it('stops growing at a full pack', () => {
    const path = nextPack(play(newPack(3))).paths[0];
    const full: Pack = { seed: 3, paths: Array.from({ length: MAX_DOGS }, () => path) };
    const round = createRound(full);
    tickRound(round, { x: 500, y: 900 });
    expect(nextPack(round)).toBe(full);
  });
});

describe('a pack in a link', () => {
  it('comes back from the link as it went in, and plays out the same', () => {
    const first = play(newPack(123456), [0, 0.5]);
    const pack = nextPack(play(nextPack(first), [0.5, 1]));
    const hash = encodePack(pack);
    expect(hash.length).toBeLessThan(1700); // two dogs: well inside what a chat will carry
    const back = decodePack('#' + hash)!;
    expect(back.seed).toBe(pack.seed);
    expect(back.paths.map((p) => Array.from(p))).toEqual(pack.paths.map((p) => Array.from(p)));
    expect(replayScore(back)).toEqual(replayScore(pack));
    expect(replayScore(pack).dogs).toBe(2);
  });

  it('carries a new field with no dogs yet', () => {
    expect(decodePack(encodePack(newPack(77)))).toEqual({ seed: 77, paths: [] });
  });

  it('turns away what is not a pack', () => {
    expect(decodePack('')).toBeNull();
    expect(decodePack('#')).toBeNull();
    expect(decodePack('not a pack!')).toBeNull();
    expect(decodePack('2s.***')).toBeNull();
    expect(decodePack('2s.' + 'A'.repeat(900))).toBeNull();
    expect(decodePack('2s' + '.AAAA'.repeat(MAX_DOGS + 1))).toBeNull();
    expect(decodePack('zzzzzzzz')).toBeNull();
  });
});

describe('goals', () => {
  it('rise with the dogs and end at the whole flock', () => {
    expect(goalFor(1)).toBe(10);
    expect(goalFor(2)).toBe(25);
    for (let d = 2; d <= MAX_DOGS + 1; d++) expect(goalFor(d)).toBeGreaterThanOrEqual(goalFor(d - 1));
    expect(goalFor(MAX_DOGS)).toBe(SHEEP);
    expect(goalFor(MAX_DOGS + 1)).toBe(SHEEP);
    expect(goalFor(0)).toBe(10);
  });
});

describe('kind fields', () => {
  // The sweep the hint asks for: side to side below the flock, moving up the field over the round.
  const sweep = (t: number): Vec => {
    const f = t / ROUND_TICKS;
    return { x: 500 + Math.sin(t / 50) * (420 - f * 300), y: 960 - f * 760 };
  };

  it('are kind to someone who sweeps from below, as the hint says', () => {
    expect(KIND_FIELDS.length).toBeGreaterThanOrEqual(20);
    for (const seed of KIND_FIELDS) {
      const round = createRound(newPack(seed));
      for (let t = 0; !round.over; t++) tickRound(round, sweep(t));
      expect(scoreOf(round).home, `field ${seed}`).toBeGreaterThanOrEqual(20);
    }
  }, 60000);

  it('are dealt from the whole list', () => {
    expect(kindField(0)).toBe(KIND_FIELDS[0]);
    expect(kindField(0.9999)).toBe(KIND_FIELDS[KIND_FIELDS.length - 1]);
    expect(new Set(KIND_FIELDS).size).toBe(KIND_FIELDS.length);
  });
});

describe('the demo a first visit watches', () => {
  it('starts on kind fields, and its dog gets most of the flock home there', () => {
    for (const seed of DEMO_FIELDS) expect(KIND_FIELDS).toContain(seed);
    for (const seed of [DEMO_FIELDS[0], DEMO_FIELDS[8], DEMO_FIELDS[17]]) {
      const round = createRound(newPack(seed));
      while (round.tick < 1380) demoTick(round);
      expect(scoreOf(round).home).toBeGreaterThanOrEqual(50);
    }
  });

  it('deals every first field, and only those', () => {
    expect(firstField(0)).toBe(DEMO_FIELDS[0]);
    expect(firstField(0.9999)).toBe(DEMO_FIELDS[DEMO_FIELDS.length - 1]);
    expect(firstField(1)).toBe(DEMO_FIELDS[DEMO_FIELDS.length - 1]);
  });
});
