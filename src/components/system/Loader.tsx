'use client';

import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { playKatanaSring } from '@/lib/audio';
import { ensureGsapPlugins, gsap } from '@/lib/gsap';
import { getDiagonalKatanaMetrics } from '@/lib/katanaGeometry';

/**
 * Theme-Aware Animated FJ Monogram Preloader with Continuous Top-Right -> Bottom-Left Katana Slash:
 * - Solid GPU-composited crimson aura + razor white-hot steel core (zero SVG dash artifacts!)
 * - Hidden (`opacity: 0; transform: scaleX(0)`) on SSR/initial paint so it NEVER sticks at frame 0
 * - Exact viewport trigonometry aims the cut corner-to-corner on desktop & mobile alike
 */
export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const topHalfRef = useRef<HTMLDivElement>(null);
  const bottomHalfRef = useRef<HTMLDivElement>(null);
  const slashBeamRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      if (done || !rootRef.current) return;
      ensureGsapPlugins();

      const finish = () => {
        window.dispatchEvent(new CustomEvent('fjw:loader-complete'));
        setDone(true);
      };
      const ceiling = window.setTimeout(finish, 3400);

      if (reducedMotion) {
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.22,
          ease: 'power2.out',
          onComplete: () => {
            window.clearTimeout(ceiling);
            finish();
          },
        });
        return () => window.clearTimeout(ceiling);
      }

      const strokes = rootRef.current.querySelectorAll<SVGPathElement>('[data-loader-stroke]');
      strokes.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });

      const beam = slashBeamRef.current;
      if (beam) {
        const { width, angleDeg } = getDiagonalKatanaMetrics();
        gsap.set(beam, {
          width,
          rotation: angleDeg,
          scaleX: 0,
          opacity: 0,
          transformOrigin: '100% 50%',
          force3D: true,
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(ceiling);
          finish();
        },
      });

      // 1. FJ Logo draws cleanly with subtle halo pulse & wordmark reveal
      tl.fromTo(
        ringRef.current,
        { scale: 0.65, opacity: 0 },
        { scale: 1.05, opacity: 0.9, duration: 0.78, ease: 'power3.out' },
        0,
      )
        .to(
          strokes,
          {
            strokeDashoffset: 0,
            duration: 0.82,
            stagger: 0.14,
            ease: 'power2.inOut',
          },
          0.06,
        )
        .fromTo(
          wordmarkRef.current,
          { y: 12, opacity: 0, letterSpacing: '0.32em' },
          { y: 0, opacity: 1, letterSpacing: '0.2em', duration: 0.55, ease: 'power3.out' },
          0.42,
        )
        .to(ringRef.current, { scale: 1.35, opacity: 0, duration: 0.42, ease: 'power2.out' }, 0.8)
        // 2. Emblem dissolves into continuous Top-Right -> Bottom-Left katana slash + audio
        .to(contentRef.current, {
          opacity: 0,
          scale: 0.9,
          duration: 0.24,
          ease: 'power3.in',
        })
        .call(
          () => {
            playKatanaSring();
          },
          undefined,
          '-=0.06',
        )
        .fromTo(
          beam,
          { scaleX: 0, opacity: 1 },
          { scaleX: 1, opacity: 1, duration: 0.28, ease: 'expo.inOut', force3D: true },
          '<',
        )
        .fromTo(
          flashRef.current,
          { opacity: 0 },
          { opacity: 0.24, duration: 0.11, ease: 'power2.out' },
          '-=0.14',
        )
        .to(flashRef.current, { opacity: 0, duration: 0.2, ease: 'power2.out' })
        .to(beam, { opacity: 0, duration: 0.18, ease: 'power2.out' }, '<')
        // 3. Dramatic diagonal curtain split along the exact Top-Right -> Bottom-Left seam
        .call(
          () => {
            window.dispatchEvent(new CustomEvent('fjw:loader-open'));
          },
          undefined,
          '-=0.18',
        )
        .to(
          topHalfRef.current,
          { xPercent: -102, yPercent: -102, duration: 0.78, ease: 'expo.inOut' },
          '<',
        )
        .to(
          bottomHalfRef.current,
          { xPercent: 102, yPercent: 102, duration: 0.78, ease: 'expo.inOut' },
          '<',
        );

      return () => {
        window.clearTimeout(ceiling);
      };
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  if (done) return null;

  return (
    <>
      <noscript>
        <style>{'.fjw-loader{display:none!important}'}</style>
      </noscript>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="fjw-loader fixed inset-0 z-[100] overflow-hidden"
      >
        {/* Top-left diagonal half (1% overlap along seam prevents any sub-pixel hairline) */}
        <div
          ref={topHalfRef}
          className="absolute inset-0 bg-bg will-change-transform"
          style={{ clipPath: 'polygon(0% 0%, 101% 0%, 0% 101%)' }}
        />

        {/* Bottom-right diagonal half */}
        <div
          ref={bottomHalfRef}
          className="absolute inset-0 bg-bg will-change-transform"
          style={{ clipPath: 'polygon(100% -1%, 100% 100%, -1% 100%)' }}
        />

        {/* Brief crimson slash flash */}
        <div
          ref={flashRef}
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 45% at 50% 50%, var(--accent) 0%, transparent 72%)',
          }}
        />

        {/* Continuous GPU Katana Beam anchored at Top-Right (hidden on SSR until slash fires!) */}
        <div
          ref={slashBeamRef}
          className="pointer-events-none absolute right-0 top-0 -mt-6 flex h-12 items-center will-change-transform"
          style={{
            opacity: 0,
            transformOrigin: '100% 50%',
            transform: 'scaleX(0)',
          }}
        >
          {/* Feathered accent aura band */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(var(--accent-rgb), 0.48) 34%, rgba(var(--accent-bright-rgb), 0.85) 50%, rgba(var(--accent-rgb), 0.48) 66%, transparent 100%)',
            }}
          />
          {/* Solid razor-thin steel edge */}
          <div
            className="relative h-[3px] w-full"
            style={{
              background:
                'linear-gradient(270deg, var(--accent) 0%, #F5F2ED 30%, #FFFFFF 65%, #F5F2ED 88%, transparent 100%)',
            }}
          />
        </div>

        {/* Theme-Aware Animated FJ Logo Signature */}
        <div
          ref={contentRef}
          className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-6 px-6 text-text"
        >
          <div className="relative flex items-center justify-center">
            <div
              ref={ringRef}
              className="pointer-events-none absolute h-32 w-32 rounded-pill border border-accent/45 opacity-0 shadow-[0_0_40px_var(--accent-glow)]"
            />
            <svg width="96" height="96" viewBox="0 0 40 40" fill="none">
              <path
                data-loader-stroke
                d="M9 31V9H21M9 19H19"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="square"
              />
              <path
                data-loader-stroke
                d="M29 9V24.5C29 28.2 26.8 30.5 23.8 30.5C21.8 30.5 20.4 29.7 19.4 28.6"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="square"
              />
              <path
                data-loader-stroke
                d="M4 25.5L36 18.7"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <span
            ref={wordmarkRef}
            className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-text-muted opacity-0"
          >
            federicojw.my.id
          </span>
        </div>
      </div>
    </>
  );
}
