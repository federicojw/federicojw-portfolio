'use client';

/**
 * Computes exact viewport diagonal from Top-Right (vw, 0) -> Bottom-Left (0, vh).
 * When applied to an element anchored at `top: 0; right: 0; transform-origin: 100% 50%`,
 * rotating by `angleDeg` (-atan2(vh, vw)) aims a solid continuous beam straight across
 * the screen corner-to-corner on any desktop, ultrawide, or mobile aspect ratio.
 */
export function getDiagonalKatanaMetrics(): { width: number; angleDeg: number } {
  if (typeof window === 'undefined') {
    return { width: 2200, angleDeg: -28 };
  }
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const width = Math.ceil(Math.hypot(vw, vh)) + 64;
  const angleDeg = -((Math.atan2(vh, vw) * 180) / Math.PI);
  return { width, angleDeg };
}
