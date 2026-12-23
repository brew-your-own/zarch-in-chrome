import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadBest, recordScore } from './gameOver';

describe('best score', () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('starts at 0 and only records improvements', () => {
    expect(loadBest('valleys')).toBe(0);
    expect(recordScore('valleys', 300)).toBe(true);
    expect(recordScore('valleys', 200)).toBe(false);
    expect(recordScore('valleys', 300)).toBe(false);
    expect(loadBest('valleys')).toBe(300);
  });

  it('keeps a best for each map', () => {
    recordScore('valleys', 300);
    expect(loadBest('highlands')).toBe(0);
    expect(recordScore('highlands', 100)).toBe(true);
    expect(loadBest('valleys')).toBe(300);
    expect(loadBest('highlands')).toBe(100);
  });

  it('ignores junk and survives missing storage', () => {
    for (const junk of ['lots', '7', '[]', 'null', '{"valleys":"lots"}']) {
      store.set('zarch.best.v2', junk);
      expect(loadBest('valleys')).toBe(0);
    }
    expect(recordScore('valleys', 50)).toBe(true);
    vi.stubGlobal('localStorage', undefined);
    expect(loadBest('valleys')).toBe(0);
    expect(() => recordScore('valleys', 100)).not.toThrow();
  });
});
