'use client';

import type Lenis from 'lenis';

/**
 * Smooth S-curve easing (easeInOutCubic) so programmatic scrolling (Home -> Skills,
 * Back to top, Experience jumps) visibly accelerates, glides smoothly across intermediate
 * sections, and lands softly without feeling like an instant jump.
 */
export const SMOOTH_GLIDE_EASING = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function smoothScrollTo(
  target: number | HTMLElement,
  lenis: Lenis | undefined,
  options?: { offset?: number; duration?: number },
): void {
  const offset = options?.offset ?? 0;

  const startY = window.scrollY;
  const targetY =
    typeof target === 'number'
      ? Math.max(0, target + offset)
      : Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset);
  const distance = Math.abs(targetY - startY);

  // Crisp distance-scaled duration: ~0.55s for nearby sections, ~1.1s max for full-page glides
  const duration =
    options?.duration ?? Math.min(1.15, Math.max(0.55, 0.42 + distance / 4200));

  if (lenis) {
    lenis.scrollTo(targetY, {
      duration,
      easing: SMOOTH_GLIDE_EASING,
      force: true,
    });
    return;
  }

  const delta = targetY - startY;
  const durMs = duration * 1000;
  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durMs);
    const eased = SMOOTH_GLIDE_EASING(progress);
    window.scrollTo(0, startY + delta * eased);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };

  window.requestAnimationFrame(step);
}
