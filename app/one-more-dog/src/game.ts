// A prototype, not in the store yet (see JOURNAL.md, 2026-12-12 and 12-13): the rules of the
// herding game on top of the flock. Pure and deterministic like flock.ts: no DOM, no clock, no
// Math.random. The page feeds it where the live dog is, one call a tick.
//
// A round is 30 seconds. The dogs of earlier runs (the pack) replay beside the live one. When the
// round ends, the live dog's run joins the pack, so the next round has one more dog.

import {
  DEFAULT_FIELD,
  TICKS_PER_SECOND,
  createFlock,
  decodePath,
  encodePath,
  homeCount,
  pathAt,
  recorder,
  step,
  type Field,
  type Flock,
  type Vec,
} from './flock';

export const ROUND_SECONDS = 30;
export const ROUND_TICKS = ROUND_SECONDS * TICKS_PER_SECOND;
export const SHEEP = 100;
/** More dogs than this would not fit in a link people can paste (about 800 characters a dog). */
export const MAX_DOGS = 8;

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
  /** Keeps the live dog's run. */
  rec: ReturnType<typeof recorder>;
}

export interface Score {
  home: number;
  sheep: number;
  /** Dogs that worked this round: the pack's, plus the live one. */
  dogs: number;
  /** Everyone home before the time was up: the tick it happened at, else null. */
  allHomeAt: number | null;
}

/** Where a new dog waits before the player moves: bottom centre, away from the sheep. */
export function startPlace(field: Field = DEFAULT_FIELD): Vec {
  return { x: field.w / 2, y: field.h - 40 };
}

export function newPack(seed: number): Pack {
  return { seed: seed >>> 0, paths: [] };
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
    rec: recorder(field),
  };
}

/**
 * One tick. `dogAt` is where the player's finger or pointer is, in field units (omit it to leave
 * the dog where it was). The live dog goes straight there: a finger is the dog.
 */
export function tickRound(round: Round, dogAt?: Vec | null): void {
  if (round.over) return;
  const { field, pack, flock } = round;
  if (round.dog && dogAt) {
    round.dog = { x: clamp(dogAt.x, 0, field.w), y: clamp(dogAt.y, 0, field.h) };
  }
  for (let i = 0; i < pack.paths.length; i++) {
    round.ghosts[i] = pathAt(pack.paths[i], round.tick, field) ?? round.ghosts[i];
  }
  const dogs = round.dog ? [...round.ghosts, round.dog] : round.ghosts;
  if (round.dog) round.rec.add(round.dog);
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
  return { seed: round.pack.seed, paths: [...round.pack.paths, round.rec.path()] };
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
    // A run is at most 30 seconds, ten places a second, two bytes a place.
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
