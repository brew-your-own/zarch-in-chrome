/** What the browser and device can do, as far as the game cares. */

/** Matches when there is a mouse, trackpad or pen anywhere, not just a touch screen. */
export const FINE_POINTER = '(any-pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function media(query: string, fallback: boolean): boolean {
  return typeof matchMedia === 'function' ? matchMedia(query).matches : fallback;
}

/** Whether the craft can be flown here: that takes a mouse or trackpad, and a browser that can lock the pointer. */
export function canFly(): boolean {
  return media(FINE_POINTER, true) && typeof Element !== 'undefined' && 'requestPointerLock' in Element.prototype;
}

/** Whether the system is set to reduce motion. */
export function prefersReducedMotion(): boolean {
  return media(REDUCED_MOTION, false);
}
