'use client';

import { useEffect, useRef, useState } from 'react';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { gsap } from '@/lib/gsap';

/**
 * Saved Preset: Precision Blade Diamond Reticle Cursor.
 * Swap import in src/app/layout.tsx to reuse anytime.
 */
export function CursorDiamondPreset() {
  const pointerFine = usePointerFine();
  const reducedMotion = useReducedMotion();
  const coreRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!pointerFine || reducedMotion) return;
    const core = coreRef.current;
    const aura = auraRef.current;
    if (!core || !aura) return;

    const coreX = gsap.quickTo(core, 'x', { duration: 0.08, ease: 'power3.out' });
    const coreY = gsap.quickTo(core, 'y', { duration: 0.08, ease: 'power3.out' });
    const auraX = gsap.quickTo(aura, 'x', { duration: 0.28, ease: 'power3.out' });
    const auraY = gsap.quickTo(aura, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      coreX(e.clientX);
      coreY(e.clientY);
      auraX(e.clientX);
      auraY(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      setInteractive(Boolean(target?.closest('a, button, [role="button"], input, textarea, select')));
    };

    const onLeave = () => setVisible(false);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [pointerFine, reducedMotion]);

  if (!pointerFine || reducedMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <div
        ref={auraRef}
        className={cn(
          'fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[4px] border will-change-transform',
          'transition-[width,height,border-color,background-color,opacity] duration-200 ease-[var(--ease-ios)]',
          !visible ? 'opacity-0' : 'opacity-100',
          interactive ? 'h-8 w-8 border-accent bg-accent-soft' : 'h-6 w-6 border-accent/45',
        )}
      />
      <div
        ref={coreRef}
        className={cn(
          'fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-accent will-change-transform',
          !visible ? 'opacity-0' : 'opacity-100',
        )}
      />
    </div>
  );
}
