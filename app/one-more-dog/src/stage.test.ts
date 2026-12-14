import { describe, expect, it } from 'vitest';
import { decodePack, newPack } from './game';
import { pitchOf } from './sound';
import { dareLink, decodeDare, packLink, shareWords } from './Stage';

describe('what a link carries', () => {
  it('reads a dare: the field and the number of dogs to beat', () => {
    const link = dareLink(777, 4);
    expect(link).toBe('https://idangibauto.github.io/one-more-dog/#ll!4');
    expect(decodeDare(new URL(link).hash)).toEqual({ seed: 777, dogs: 4 });
  });

  it('does not take a pack, a stray word or an impossible number of dogs for a dare', () => {
    expect(decodeDare('#ll')).toBeNull();
    expect(decodeDare('#ll!0')).toBeNull();
    expect(decodeDare('#ll!12')).toBeNull();
    expect(decodeDare('#ll.AAAA')).toBeNull();
    expect(decodeDare('')).toBeNull();
    // And a dare is not a pack.
    expect(decodePack('#ll!4')).toBeNull();
  });

  it('links a pack to the game’s own page', () => {
    expect(packLink(newPack(777))).toBe('https://idangibauto.github.io/one-more-dog/#ll');
  });
});

describe('the words that go with a link', () => {
  it('asks for one more dog while sheep are still out', () => {
    expect(shareWords({ home: 71, sheep: 100, dogs: 3, allHomeAt: null })).toBe(
      '3 dogs, 71 of 100 sheep home. This flock needs one more dog: yours.',
    );
    expect(shareWords({ home: 20, sheep: 100, dogs: 1, allHomeAt: null })).toMatch(/^One dog, 20 of 100/);
  });

  it('dares a friend once the whole flock is home', () => {
    expect(shareWords({ home: 100, sheep: 100, dogs: 4, allHomeAt: 1500 })).toBe(
      'I got all 100 sheep home with 4 dogs. Can you do it with fewer?',
    );
    expect(shareWords({ home: 100, sheep: 100, dogs: 1, allHomeAt: 1500 })).toMatch(/with one dog/);
  });
});

describe('the sound of sheep getting home', () => {
  it('climbs as the fold fills, and stays in a range a phone can play', () => {
    expect(pitchOf(2)).toBeGreaterThan(pitchOf(1));
    expect(pitchOf(15)).toBeGreaterThan(pitchOf(6));
    expect(pitchOf(16)).toBe(pitchOf(1));
    for (let n = 1; n <= 100; n++) {
      expect(pitchOf(n)).toBeGreaterThanOrEqual(196);
      expect(pitchOf(n)).toBeLessThan(1400);
    }
  });
});
