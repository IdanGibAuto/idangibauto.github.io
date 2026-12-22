// The customers' cards: each motif is the moves that make it, so every card can be made in the
// bath and the score is fair. Positions are in the paper's 1 × 1 square, y down.

import type { Move } from './bath';

export type Level = 'easy' | 'medium' | 'hard';

export interface Motif {
  id: string;
  /** What the customer calls it: "a heart". */
  name: string;
  level: Level;
  /** The fewest moves that make it: what the card says ("2 moves"). */
  moves: Move[];
}

const C = 0.5;

/** Spokes from the middle out to radius `to`, or in from there when `inward`. */
function spokes(count: number, from: number, to: number, turn: number, inward = false): Move[] {
  return Array.from({ length: count }, (_, i) => {
    const a = turn + (i * Math.PI * 2) / count;
    const p: [number, number] = [C + Math.cos(a) * from, C + Math.sin(a) * from];
    const q: [number, number] = [C + Math.cos(a) * to, C + Math.sin(a) * to];
    return { t: 'stroke', path: inward ? [q, p] : [p, q] } as Move;
  });
}

export const MOTIFS: Motif[] = [
  {
    id: 'rings',
    name: 'rings',
    level: 'easy',
    moves: [
      { t: 'drop', x: C, y: C, r: 0.2, color: 0 },
      { t: 'drop', x: C, y: C, r: 0.13, color: 1 },
    ],
  },
  {
    id: 'heart',
    name: 'a heart',
    level: 'easy',
    moves: [
      { t: 'drop', x: C, y: 0.46, r: 0.17, color: 0 },
      { t: 'stroke', path: [[C, 0.22], [C, 0.78]] },
    ],
  },
  {
    id: 'leaf',
    name: 'a leaf',
    level: 'easy',
    moves: [
      { t: 'drop', x: 0.46, y: C, r: 0.17, color: 2 },
      { t: 'stroke', path: [[0.2, C], [0.82, C]] },
    ],
  },
  {
    id: 'double-heart',
    name: 'a heart in a heart',
    level: 'medium',
    moves: [
      { t: 'drop', x: C, y: 0.46, r: 0.19, color: 0 },
      { t: 'drop', x: C, y: 0.46, r: 0.11, color: 1 },
      { t: 'stroke', path: [[C, 0.2], [C, 0.8]] },
    ],
  },
  {
    id: 'tulip',
    name: 'a tulip',
    level: 'medium',
    moves: [
      { t: 'drop', x: C, y: 0.54, r: 0.18, color: 0 },
      { t: 'drop', x: C, y: 0.54, r: 0.1, color: 3 },
      { t: 'stroke', path: [[C, 0.84], [C, 0.22]] },
    ],
  },
  {
    id: 'flower',
    name: 'a flower',
    level: 'medium',
    moves: [
      { t: 'drop', x: C, y: C, r: 0.2, color: 3 },
      { t: 'drop', x: C, y: C, r: 0.08, color: 1 },
      ...spokes(5, 0.06, 0.34, -Math.PI / 2, true),
    ],
  },
  {
    id: 'star',
    name: 'a star',
    level: 'hard',
    moves: [
      { t: 'drop', x: C, y: C, r: 0.16, color: 4 },
      ...spokes(5, 0.02, 0.3, -Math.PI / 2),
    ],
  },
  {
    id: 'two-hearts',
    name: 'two hearts',
    level: 'hard',
    moves: [
      { t: 'drop', x: 0.33, y: 0.45, r: 0.12, color: 0 },
      { t: 'drop', x: 0.67, y: 0.45, r: 0.12, color: 3 },
      { t: 'stroke', path: [[0.33, 0.27], [0.33, 0.7]] },
      { t: 'stroke', path: [[0.67, 0.27], [0.67, 0.7]] },
    ],
  },
];

export function motifOf(id: string): Motif {
  const m = MOTIFS.find((x) => x.id === id);
  if (!m) throw new Error(`no motif ${id}`);
  return m;
}
