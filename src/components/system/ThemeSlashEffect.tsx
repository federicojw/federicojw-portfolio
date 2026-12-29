'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { playKatanaSring } from '@/lib/audio';
import { ensureGsapPlugins, gsap } from '@/lib/gsap';
import { getDiagonalKatanaMetrics } from '@/lib/katanaGeometry';

/**
 * Ultra-Lightweight 60fps Continuous Corner-to-Corner Diagonal Katana Slash on Dark <-> Light Switch:
 * - Solid GPU-composited beam anchored at Top-Right (vw, 0) slicing cleanly to Bottom-Left (0, vh)
 * - Zero SVG dash artifacts, zero box-shadow/blur repaint, 100% continuous full-diagonal cut
 */
export function ThemeSlashEffect() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onThemeSlash = () => {
      if (reducedMotion) return;
      const overlay = overlayRef.current;
      const beam = beamRef.current;
      if (!overlay || !beam) return;

      ensureGsapPlugins();
      playKatanaSring();

      const { width, angleDeg } = getDiagonalKatanaMetrics();
      gsap.killTweensOf(beam);
      gsap.set(overlay, { visibility: 'visible' });
      gsap.set(beam, {
        width,
        rotation: angleDeg,
        scaleX: 0,
        opacity: 1,
        transformOrigin: '100% 50%',
        force3D: true,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(overlay, { visibility: 'hidden' });
        },
      });

      tl.to(beam, {
        scaleX: 1,
        duration: 0.24,
        ease: 'expo.inOut',
        force3D: true,
      }).to(
        beam,
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
        },
        0.16,
      );
    };

    window.addEventListener('fjw:theme-slash', onThemeSlash);
    return () => window.removeEventListener('fjw:theme-slash', onThemeSlash);
  }, [reducedMotion]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[105] overflow-hidden"
      style={{ visibility: 'hidden' }}
    >
      <div
        ref={beamRef}
        className="pointer-events-none absolute right-0 top-0 -mt-8 flex h-16 items-center will-change-transform"
        style={{
          opacity: 0,
          transformOrigin: '100% 50%',
          transform: 'scaleX(0)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(var(--accent-rgb), 0.5) 35%, rgba(var(--accent-bright-rgb), 0.88) 50%, rgba(var(--accent-rgb), 0.5) 65%, transparent 100%)',
          }}
        />
        <div
          className="relative h-[3px] w-full"
          style={{
            background:
              'linear-gradient(270deg, var(--accent) 0%, #F5F2ED 30%, #FFFFFF 65%, #F5F2ED 88%, transparent 100%)',
          }}
        />
      </div>
    </div>
  );
}
