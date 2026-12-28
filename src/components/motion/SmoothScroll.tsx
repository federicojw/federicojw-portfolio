'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import { ensureGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap';

interface SmoothScrollProps {
  children: ReactNode;
}

/**
 * Syncs Lenis directly to GSAP ScrollTrigger + GPU top progress bar:
 * - Zero React re-renders AND zero `:root` CSS custom property writes per frame
 *   (avoids triggering full-document style recalculation at 60fps!).
 */
function LenisBridge() {
  const barRef = useRef<HTMLDivElement>(null);

  useLenis(({ progress }) => {
    if (barRef.current) {
      barRef.current.style.transform = `scale3d(${progress}, 1, 1)`;
    }
    ScrollTrigger.update();
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2.5px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-accent will-change-transform"
      />
    </div>
  );
}

/**
 * Locked 60fps EternaCloud-grade Lenis + GSAP unified ticker engine:
 * - Single `gsap.ticker` loop (`autoRaf: false`) so Lenis, ScrollTrigger, and Silk advance in lockstep
 * - `syncTouch: false` keeps mobile touch scrolling 100% native 60/120fps while desktop wheel glides smoothly
 */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    ensureGsapPlugins();

    function tick(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const initRefresh = window.setTimeout(() => ScrollTrigger.refresh(), 300);

    return () => {
      window.clearTimeout(resizeTimer);
      window.clearTimeout(initRefresh);
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.09,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
        syncTouch: false,
        gestureOrientation: 'vertical',
        smoothWheel: true,
        stopInertiaOnNavigate: true,
        anchors: false,
      }}
    >
      <LenisBridge />
      {children}
    </ReactLenis>
  );
}
