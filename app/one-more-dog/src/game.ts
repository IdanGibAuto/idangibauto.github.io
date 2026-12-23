// One More Dog: the rules of the herding game on top of the flock. Pure and deterministic like
// flock.ts: no DOM, no clock, no Math.random. The page feeds it where the player points, one call
// a tick.
//
// A round is 30 seconds. The dogs of earlier runs (the pack) replay beside the live one. When the
// round ends, the live dog's run joins the pack, so the next round has one more dog.
//
// The live dog runs toward where the player points, at a dog's top speed, in short straight legs:
// ten times a second it picks the next place it will reach, and that place is what is kept. So
// the kept run is exactly the run that was played, and a replayed dog does to the flock what the
// live one did.

import {
  DEFAULT_FIELD,
  PATH_EVERY,
  TICKS_PER_SECOND,
  createFlock,
  decodePath,
  encodePath,
  homeCount,
  pathAt,
  step,
  type Field,
  type Flock,
  type Vec,
} from './flock';

export const ROUND_SECONDS = 30;
export const ROUND_TICKS = ROUND_SECONDS * TICKS_PER_SECOND;
export const SHEEP = 100;
/** More dogs than this would not fit in a link people can paste (about 800 characters a dog). */
export const MAX_DOGS = 6;
/** How far the live dog runs in a tick, in field units: across the field in about a second and a half. */
export const DOG_SPEED = 12;

/**
 * Each round's goal, by the dogs working in it (1, 2, … 6, then all of them). Only shown: it changes
 * nothing a link plays. Set from stand-ins on the kind fields (2026-12-17): a newcomer's sweep from
 * below gets a median of 24 home with one dog, 31 with two, 35 with three. Played on the real page
 * by a scripted pointer (2026-12-23) the same sweep got 13 to 18, so the first goal is 10: someone
 * who does what the hint says wins their first round. The last is the whole flock.
 */
export const GOALS: readonly number[] = [10, 25, 40, 55, 75, 100];

export function goalFor(dogs: number): number {
  return GOALS[Math.min(Math.max(1, Math.floor(dogs)), GOALS.length) - 1];
}

/** What travels in a link: the field of sheep (its seed) and every dog's run so far. */
export interface Pack {
  seed: number;
  paths: Uint8Array[];
}

export interface Round {
  pack: Pack;
  flock: Flock;
  field: Field;
  /** Where the live dog is now; null in a replay, which has no live dog. */
  dog: Vec | null;
  /** Where the dogs of earlier runs are now, in the pack's order. */
  ghosts: Vec[];
  tick: number;
  over: boolean;
  /** The tick at which the last sheep got home, if it has. */
  allHomeAt: number | null;
  /** The live dog's run so far: the places it reaches, one every PATH_EVERY ticks, a byte an axis. */
  path: number[];
}

export interface Score {
  home: number;
  sheep: number;
  /** Dogs that worked this round: the pack's, plus the live one. */
  dogs: number;
  /** Everyone home before the time was up: the tick it happened at, else null. */
  allHomeAt: number | null;
}

/** Where a new dog waits before the player moves: bottom centre, away from the sheep (a place a byte can hold). */
export function startPlace(field: Field = DEFAULT_FIELD): Vec {
  return { x: (toByte(field.w / 2, field.w) / 255) * field.w, y: (toByte(field.h - 40, field.h) / 255) * field.h };
}

function toByte(v: number, size: number): number {
  return Math.round(clamp(v / size, 0, 1) * 255);
}

export function newPack(seed: number): Pack {
  return { seed: seed >>> 0, paths: [] };
}

/**
 * The fields a new flock is dealt from: the 40 kindest of 500 (2026-12-15), measured by how many
 * sheep a plain sweep from below gets home in one round (the thing the hint asks for: 21 to 26 of
 * 100 on these, 9 on a typical random field). On a random field someone new to herding mostly got
 * none home, and on one in five even a skilled stand-in got none. Links still carry any seed.
 * A test keeps these kind if the flock ever changes.
 */
export const KIND_FIELDS: readonly number[] = [
  2767441077, 1697034193, 1274836067, 1888123616, 3184541132, 973884946,
  1309757276, 1126909542, 2140813768, 4168622220, 1718615642, 43162898,
  1557349357, 86325796, 2114134248, 978983017, 226010632, 1627191775,
  3585157809, 1909705065, 1788458060, 443779575, 3006791469, 1662112984,
  1479265250, 1148490991, 3711502885, 1204993649, 2218897875, 1592270566,
  2366824400, 3437231284, 4211785118, 3402310075, 3959094966, 3668339987,
  1457683801, 204429183, 260931841, 3267723310,
];

/** A field for a new flock, from a number in [0, 1). */
export function kindField(r: number): number {
  return KIND_FIELDS[Math.min(KIND_FIELDS.length - 1, Math.floor(Math.max(0, r) * KIND_FIELDS.length))];
}

/**
 * The kind fields where the demo's stand-in dog (view.ts) gets most of the flock home in its 23
 * seconds: a first visit starts on one of these, so what it watches is what it then plays.
 */
export const DEMO_FIELDS: readonly number[] = [
  1309757276, 226010632, 1204993649, 1697034193, 1718615642, 1126909542,
  2366824400, 2140813768, 1479265250, 204429183, 1788458060, 2218897875,
  3184541132, 3402310075, 2114134248, 4168622220, 2767441077, 3006791469,
];

/** The field of a first visit, from a number in [0, 1). */
export function firstField(r: number): number {
  return DEMO_FIELDS[Math.min(DEMO_FIELDS.length - 1, Math.floor(Math.max(0, r) * DEMO_FIELDS.length))];
}

/** A round with a live dog. `live: false` only replays the pack (what a link's receiver watches first). */
export function createRound(pack: Pack, opts: { live?: boolean; sheep?: number; field?: Field } = {}): Round {
  const field = opts.field ?? DEFAULT_FIELD;
  const flock = createFlock(pack.seed, opts.sheep ?? SHEEP, field);
  const live = opts.live ?? true;
  return {
    pack,
    flock,
    field,
    dog: live ? startPlace(field) : null,
    ghosts: pack.paths.map((p) => pathAt(p, 0, field) ?? startPlace(field)),
    tick: 0,
    over: false,
    allHomeAt: null,
    path: live ? [toByte(field.w / 2, field.w), toByte(field.h - 40, field.h)] : [],
  };
}

/**
 * One tick. `dogAt` is where the player's finger or pointer is, in field units (omit it to leave
 * the dog where it is). The live dog runs toward it at DOG_SPEED.
 */
export function tickRound(round: Round, dogAt?: Vec | null): void {
  if (round.over) return;
  const { field, pack, flock } = round;
  if (round.dog) {
    if (round.tick % PATH_EVERY === 0) {
      // Choose the place the dog reaches by the end of this leg.
      const n = round.path.length;
      const from = { x: (round.path[n - 2] / 255) * field.w, y: (round.path[n - 1] / 255) * field.h };
      let to = from;
      if (dogAt) {
        const dx = clamp(dogAt.x, 0, field.w) - from.x;
        const dy = clamp(dogAt.y, 0, field.h) - from.y;
        const dist = Math.hypot(dx, dy);
        const reach = DOG_SPEED * PATH_EVERY;
        const k = dist > reach ? reach / dist : 1;
        to = { x: from.x + dx * k, y: from.y + dy * k };
      }
      round.path.push(toByte(to.x, field.w), toByte(to.y, field.h));
    }
    round.dog = pathAt(round.path, round.tick, field) ?? round.dog;
  }
  for (let i = 0; i < pack.paths.length; i++) {
    round.ghosts[i] = pathAt(pack.paths[i], round.tick, field) ?? round.ghosts[i];
  }
  const dogs = round.dog ? [...round.ghosts, round.dog] : round.ghosts;
  step(flock, dogs);
  round.tick++;
  if (round.allHomeAt === null && homeCount(flock) === flock.count) round.allHomeAt = round.tick;
  if (round.tick >= ROUND_TICKS) round.over = true;
}

export function secondsLeft(round: Round): number {
  return Math.max(0, Math.ceil((ROUND_TICKS - round.tick) / TICKS_PER_SECOND));
}

export function scoreOf(round: Round): Score {
  return {
    home: homeCount(round.flock),
    sheep: round.flock.count,
    dogs: round.pack.paths.length + (round.dog ? 1 : 0),
    allHomeAt: round.allHomeAt,
  };
}

/** The pack for the next round: this round's live dog joins it. The oldest dogs stay; a full pack stays as it is. */
export function nextPack(round: Round): Pack {
  if (!round.dog || round.pack.paths.length >= MAX_DOGS) return round.pack;
  return { seed: round.pack.seed, paths: [...round.pack.paths, Uint8Array.from(round.path)] };
}

/** What a pack does by itself, with no live dog: the number a link can honestly quote. */
export function replayScore(pack: Pack, opts: { sheep?: number; field?: Field } = {}): Score {
  const round = createRound(pack, { ...opts, live: false });
  while (!round.over) tickRound(round);
  return scoreOf(round);
}

/** A pack as the part of a link after `#`: the seed in base 36, then each run, joined by dots. */
export function encodePack(pack: Pack): string {
  return [pack.seed.toString(36), ...pack.paths.map(encodePath)].join('.');
}

export function decodePack(hash: string): Pack | null {
  const text = hash.replace(/^#/, '');
  if (!text) return null;
  const [seedText, ...runs] = text.split('.');
  if (!/^[0-9a-z]{1,7}$/.test(seedText)) return null;
  const seed = parseInt(seedText, 36);
  if (!Number.isFinite(seed) || seed > 0xffffffff) return null;
  if (runs.length > MAX_DOGS) return null;
  const paths: Uint8Array[] = [];
  for (const run of runs) {
    // A run is at most 30 seconds, ten places a second and the start, two bytes a place.
    if (run.length === 0 || run.length > 820) return null;
    const path = decodePath(run);
    if (!path || path.length < 2) return null;
    paths.push(path);
  }
  return { seed, paths };
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}
