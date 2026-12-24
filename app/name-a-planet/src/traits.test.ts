import { describe, expect, it } from 'vitest';
import { apply, uniformsOf, viewMatrix } from './renderer';
import { FRAGMENT } from './shader';
import { cleanWord, funFactsOf, MAX_WORD, planetOf, TIER_FROM, tierOf, wonderOdds, wordFromHash, wordKey, wordToHash, type Tier } from './traits';

const WORDS = ['Dana', 'Idan', 'Mochi', 'Tel Aviv', 'Luna', 'Claude', 'pizza', 'Noa', 'שלום', 'Zoë', '東京', '🙂', 'a', '42'];

describe('a word and its planet', () => {
  it('gives the same planet every time, whatever the capitals and the spaces', () => {
    for (const word of WORDS) expect(planetOf(word)).toEqual(planetOf(word));
    expect(planetOf('  dana ').kind).toBe(planetOf('DANA').kind);
    expect(planetOf('tel   aviv').offset).toEqual(planetOf('Tel Aviv').offset);
    expect(planetOf('  dana ').word).toBe('dana');
  });

  // The same word must make the same planet next year too: links are out there.
  it('never changes the planet of a word that has shipped', () => {
    const dana = planetOf('Dana');
    expect([dana.kind, dana.moons.length, dana.rings !== null]).toEqual(['lava', 1, false]);
    const luna = planetOf('Luna');
    expect([luna.kind, luna.moons.length, luna.rings !== null]).toEqual(['ice', 2, true]);
    const cat = planetOf('cat');
    expect([cat.kind, cat.moons.length, cat.rings !== null]).toEqual(['gas', 2, true]);
  });

  it('gives different words different planets', () => {
    const seen = new Set(WORDS.map((w) => planetOf(w).offset.join()));
    expect(seen.size).toBe(WORDS.length);
  });

  it('makes every kind of planet, and keeps every number in range', () => {
    const kinds = new Map<string, number>();
    let ringed = 0;
    // One expect at the end: an expect per number took 4 seconds, near the limit.
    const wrong: string[] = [];
    for (let i = 0; i < 2000; i++) {
      const p = planetOf(`word ${i}`);
      const check = (what: string, ok: boolean) => {
        if (!ok) wrong.push(`word ${i}: ${what}`);
      };
      kinds.set(p.kind, (kinds.get(p.kind) ?? 0) + 1);
      if (p.rings) {
        ringed++;
        check('rings have a width', p.rings.outer > p.rings.inner);
        check('rings clear the planet', p.rings.inner > 1.2);
      }
      check('moons', p.moons.length <= 3);
      check('moons clear the rings', p.moons.every((moon) => moon.orbit > (p.rings?.outer ?? 1) + 0.3));
      check('sea level', p.seaLevel >= 0 && p.seaLevel < 1);
      check('clouds', p.clouds >= 0 && p.clouds <= 1);
      check('colours', [...p.palette, p.cloudColor, p.atmosphere].every((colour) => [...colour].every((c) => c >= 0 && c <= 1)));
      check('radius', p.facts.radiusKm > 2000);
      check('gravity', p.facts.gravity > 0);
      check('bands are for gas', (p.kind === 'gas') === (p.bands > 0));
    }
    expect(wrong).toEqual([]);
    expect([...kinds.keys()].sort()).toEqual(['desert', 'garden', 'gas', 'ice', 'jungle', 'lava', 'ocean']);
    for (const count of kinds.values()) expect(count).toBeGreaterThan(80);
    expect(ringed).toBeGreaterThan(150);
    expect(ringed).toBeLessThan(500);
  });

  it('tidies what was typed and keeps it short', () => {
    expect(cleanWord('  hello \n  world ')).toBe('hello world');
    expect(Array.from(cleanWord('x'.repeat(80))).length).toBe(MAX_WORD);
    expect(Array.from(cleanWord('🙂'.repeat(40))).length).toBe(MAX_WORD);
    expect(wordKey(' DaNa ')).toBe('dana');
    expect(planetOf('   ').word).toBe('?');
  });

  it('carries the word in the link, after the #, in any script', () => {
    for (const word of WORDS) expect(wordFromHash(wordToHash(word))).toBe(cleanWord(word));
    expect(wordToHash('Tel Aviv')).toBe('#Tel%20Aviv');
    expect(wordToHash('  ')).toBe('');
    expect(wordFromHash('')).toBe('');
    expect(wordFromHash('#%E0%A4%A')).toBe('%E0%A4%A');
  });
});

describe('how rare a planet is, and its wonders', () => {
  // Wonders came after the first links were out: they are drawn after every
  // earlier roll, so the words pinned above kept their planets.
  it('keeps what every word makes, wonders and tier included', () => {
    const telAviv = planetOf('Tel Aviv');
    expect([telAviv.kind, telAviv.tier, telAviv.oneIn]).toEqual(['jungle', 'Legendary', 73099]);
    expect(telAviv.wonders).toEqual(['glowSeas', 'comet', 'twinSuns']);
    const mars = planetOf('Mars');
    expect([mars.kind, mars.tier, mars.wonders]).toEqual(['garden', 'Epic', ['glowSeas']]);
    expect([planetOf('Luna').tier, planetOf('Dana').tier, planetOf('Idan').tier]).toEqual(['Rare', 'Uncommon', 'Common']);
    expect(planetOf('Rome').wonders).toEqual(['aurora']);
  });

  it('works out "1 in N" from the real chances, and the tiers follow from it', () => {
    // Dana: a lava world (8 in 100) with one moon (38 in 100), nothing else.
    expect(planetOf('Dana').oneIn).toBe(Math.round(1 / (0.08 * 0.38)));
    expect(tierOf(TIER_FROM.Uncommon - 1)).toBe('Common');
    expect(tierOf(TIER_FROM.Uncommon)).toBe('Uncommon');
    expect(tierOf(TIER_FROM.Epic)).toBe('Epic');
    expect(tierOf(10 ** 7)).toBe('Legendary');
  });

  it('gives each tier about the share of words its name promises, and wonders as often as their odds', () => {
    const tiers: Record<string, number> = {};
    const wonders: Record<string, number> = {};
    const N = 20000;
    const wrong: string[] = [];
    for (let i = 0; i < N; i++) {
      const p = planetOf(`tier test ${i}`);
      const check = (what: string, ok: boolean) => {
        if (!ok) wrong.push(`tier test ${i}: ${what}`);
      };
      tiers[p.tier] = (tiers[p.tier] ?? 0) + 1;
      for (const w of p.wonders) wonders[w] = (wonders[w] ?? 0) + 1;
      check('tier follows from its odds', p.tier === tierOf(p.oneIn));
      check('odds', p.oneIn >= 2);
      check('mood', p.mood.length > 5);
      check('lightning is for gas', !p.wonders.includes('lightning') || p.kind === 'gas');
      check('glowing seas need a sea', !p.wonders.includes('glowSeas') || ['garden', 'ocean', 'jungle'].includes(p.kind));
      check('every wonder is listed as rare', p.rare.length >= p.wonders.length);
    }
    expect(wrong).toEqual([]);
    const share = (t: Tier) => (tiers[t] ?? 0) / N;
    expect(share('Common')).toBeGreaterThan(0.3);
    expect(share('Uncommon')).toBeGreaterThan(0.3);
    expect(share('Rare')).toBeGreaterThan(0.1);
    expect(share('Rare')).toBeLessThan(0.25);
    expect(share('Epic')).toBeGreaterThan(0.03);
    expect(share('Epic')).toBeLessThan(0.1);
    expect(share('Legendary')).toBeGreaterThan(0.004);
    expect(share('Legendary')).toBeLessThan(0.025);
    // Any kind gets a comet 6 times in 100; across all kinds, about that.
    expect(wonders.comet / N).toBeCloseTo(wonderOdds('ice').comet, 1);
    expect(wonders.aurora / N).toBeCloseTo(0.1, 1);
  });

  it('says its numbers the way you would tell a friend', () => {
    const facts = funFactsOf(planetOf('Luna'));
    expect(facts[0]).toMatch(/^A day lasts \d+ hours\.$/);
    expect(facts.join(' ')).toContain('Gravity');
    expect(funFactsOf(planetOf('Dana')).join(' ')).toMatch(/hot enough to melt (lead|copper)/);
    expect(funFactsOf(planetOf('cat')).join(' ')).toContain('cloud tops');
  });
});

describe('what the shader is told', () => {
  it('names every uniform the shader declares, and nothing else', () => {
    const declared = [...FRAGMENT.matchAll(/^uniform \w+ (\w+)/gm)].map((m) => m[1]).sort();
    // uRes and uFrame depend on the canvas, so the draw loop sends them itself.
    const sent = [...Object.keys(uniformsOf(planetOf('Dana'), { time: 1, yaw: 0, pitch: 0 })), 'uRes', 'uFrame'].sort();
    expect(sent).toEqual(declared);
  });

  it('keeps the view a pure rotation and the sun a unit vector', () => {
    const m = viewMatrix(0.7, -0.4, 0.3);
    const x = apply(m, [1, 0, 0]);
    const y = apply(m, [0, 1, 0]);
    expect(Math.hypot(...x)).toBeCloseTo(1, 6);
    expect(x[0] * y[0] + x[1] * y[1] + x[2] * y[2]).toBeCloseTo(0, 6);
    for (const word of WORDS) {
      const u = uniformsOf(planetOf(word), { time: 12.5, yaw: 1, pitch: 0.5 });
      expect(Math.hypot(...u.uSun)).toBeCloseTo(1, 6);
      expect(u.uPal.length).toBe(15);
      expect(u.uMoons.length).toBe(12);
      expect(u.uDist).toBeGreaterThan(5);
    }
  });

  it('moves the moons and turns the planet with time, and only with time', () => {
    const p = planetOf('Luna');
    const a = uniformsOf(p, { time: 0, yaw: 0, pitch: 0 });
    const b = uniformsOf(p, { time: 10, yaw: 0, pitch: 0 });
    expect(a.uMoons).not.toEqual(b.uMoons);
    expect(a.uSpin).not.toEqual(b.uSpin);
    expect(a.uView).toEqual(b.uView);
  });
});
