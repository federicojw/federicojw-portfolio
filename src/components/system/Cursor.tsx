'use client';

import { useEffect, useRef } from 'react';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="tab"], input, textarea';

/**
 * Velocity-Stretch Elastic Liquid Cursor (inspired by nragland37 GSAP velocity-morph cursor):
 * - Lerp-tracked elastic outer ring that stretches/squishes dynamically along mouse angle
 * - Snappy precision center dot that locks on target
 * - Expands into a crisp glowing halo on interactive hover & pulses on click
 * - Previous diamond preset saved in CursorDiamondPreset.tsx
 */
export function Cursor() {
  const pointerFine = usePointerFine();
  const reducedMotion = useReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pointerFine || reducedMotion) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let angle = 0;
    let visible = false;
    let hovering = false;
    let pressed = false;
    let rafId = 0;

    const startTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      if (isInteractive !== hovering) {
        hovering = isInteractive;
        ring.style.borderColor = hovering ? 'var(--accent)' : 'var(--text)';
        ring.style.backgroundColor = hovering ? 'var(--accent-soft)' : 'transparent';
        ring.style.boxShadow = hovering ? '0 0 24px var(--accent-glow)' : 'none';
      }
      startTick();
    };

    const onDown = () => {
      pressed = true;
      startTick();
    };

    const onUp = () => {
      pressed = false;
      startTick();
    };

    const onLeave = () => {
      visible = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;

      const dist = Math.hypot(dx, dy);
      const velocity = Math.min(dist * 2.2, 120);
      const squeeze = hovering ? 0 : (velocity / 120) * 0.36;

      if (velocity > 3) {
        angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      }

      const baseScale = pressed ? 0.78 : hovering ? 1.55 : 1;
      const scaleX = baseScale + squeeze;
      const scaleY = Math.max(0.55, baseScale - squeeze * 0.75);

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${pressed ? 0.65 : hovering ? 1.25 : 1})`;

      // Sleep RAF when cursor settles to eliminate idle CPU wakeups
      if (dist > 0.15 || pressed) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [pointerFine, reducedMotion]);

  if (!pointerFine || reducedMotion) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[110] h-9 w-9 rounded-pill border-[1.5px] border-text/75 opacity-0 will-change-transform transition-[border-color,background-color,box-shadow,opacity] duration-200"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[111] h-2 w-2 rounded-pill bg-accent opacity-0 shadow-[0_0_10px_var(--accent-glow)] will-change-transform transition-opacity duration-200"
      />
    </>
  );
}
