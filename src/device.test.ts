import { afterEach, describe, expect, it, vi } from 'vitest';
import { canFly, FINE_POINTER, prefersReducedMotion } from './device';
import { defaultSettings } from './settings';

/** A browser whose media queries in `matching` hold, with or without pointer lock. */
function browser(matching: string[], pointerLock = true): void {
  class Element {}
  if (pointerLock) Object.assign(Element.prototype, { requestPointerLock() {} });
  vi.stubGlobal('Element', Element);
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: matching.includes(query) }));
}

describe('device', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('can fly only with a fine pointer and pointer lock', () => {
    browser([FINE_POINTER]);
    expect(canFly()).toBe(true);
    browser([]);
    expect(canFly()).toBe(false);
    browser([FINE_POINTER], false);
    expect(canFly()).toBe(false);
  });

  it('starts with reduced motion when the system asks for it', () => {
    expect(prefersReducedMotion()).toBe(false);
    expect(defaultSettings().display.calm).toBe(false);
    browser(['(prefers-reduced-motion: reduce)']);
    expect(prefersReducedMotion()).toBe(true);
    expect(defaultSettings().display.calm).toBe(true);
  });
});
