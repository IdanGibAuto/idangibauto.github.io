import { describe, expect, it } from 'vitest';
import { COVERS, OCCASIONS } from '../lib';
import { CARD, LAYER_Z, fitLines, sceneOf } from './art';
import { COVER_LOOKS, SKIES, coverLook, skyOf } from './look';

describe('the pop-up card art', () => {
  it('has a scene for every occasion, with four layers that fold flat inside the closed card', () => {
    for (const o of OCCASIONS) {
      const scene = sceneOf(o.id);
      expect(scene.layers, o.id).toHaveLength(LAYER_Z.length);
      scene.layers.forEach((layer, i) => {
        expect(layer.h, `${o.id} layer ${i}`).toBeGreaterThan(0);
        expect(LAYER_Z[i] + layer.h, `${o.id} layer ${i}`).toBeLessThanOrEqual(CARD.d + 1e-9);
      });
      expect(scene.confetti.length, o.id).toBeGreaterThan(0);
      expect(SKIES[o.id], o.id).toHaveLength(2);
    }
  });

  it('has a look for every cover colour, and falls back for unknown ones', () => {
    for (const c of COVERS) expect(COVER_LOOKS[c.id], c.id).toBeDefined();
    expect(coverLook('nonsense')).toBe(COVER_LOOKS[COVERS[0].id]);
    expect(skyOf('nonsense')).toEqual(skyOf(OCCASIONS[0].id));
    expect(sceneOf('nonsense')).toBe(sceneOf(OCCASIONS[0].id));
  });

  it('breaks a title into lines that fit, shrinking it when it must', () => {
    // A fake measure: every character is 10 pixels wide at size 20.
    let size = 20;
    const ctx = {
      set font(f: string) {
        size = Number(/(\d+)px/.exec(f)?.[1] ?? 20);
      },
      measureText: (t: string) => ({ width: [...t].length * size * 0.5 }),
    } as unknown as CanvasRenderingContext2D;
    expect(fitLines(ctx, 'Happy birthday, Sam!', 200, 2, 20, 8)).toEqual({ lines: ['Happy birthday, Sam!'], size: 20 });
    const two = fitLines(ctx, 'Congratulations on the new job, Noa!', 200, 2, 20, 8);
    expect(two.lines.length).toBeLessThanOrEqual(2);
    expect(two.lines.join(' ')).toBe('Congratulations on the new job, Noa!');
    const long = fitLines(ctx, 'x'.repeat(200), 100, 2, 20, 8);
    expect(long.lines).toHaveLength(2);
    expect(long.lines[1].endsWith('…')).toBe(true);
  });
});
