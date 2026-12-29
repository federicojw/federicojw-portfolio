'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { shuffleBackgroundOnDom } from '@/hooks/useBackground';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { playKatanaSring } from '@/lib/audio';
import { ensureGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap';
import { getDiagonalKatanaMetrics } from '@/lib/katanaGeometry';
import { shufflePaletteOnDom } from '@/lib/palettes';

interface RouteTransitionContextValue {
  navigate: (href: string) => void;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  navigate: () => {},
});

export function useRouteTransition(): RouteTransitionContextValue {
  return useContext(RouteTransitionContext);
}

interface TransitionProviderProps {
  children: ReactNode;
}

/**
 * Theme-Aware Animated FJ Logo + Katana Route Transition (zero seam, no 0-100% numbers):
 * 1. Two overlapped 12° theme-aware curtains (`bg-bg`) seal the viewport cleanly
 * 2. FJ geometric monogram animates with a pulsing crimson halo ring & brand wordmark
 * 3. Route settles -> glowing katana blade slices open -> destination reveals smoothly
 */
export function TransitionProvider({ children }: TransitionProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const reducedMotion = useReducedMotion();

  const overlayRef = useRef<HTMLDivElement>(null);
  const topHalfRef = useRef<HTMLDivElement>(null);
  const bottomHalfRef = useRef<HTMLDivElement>(null);
  const slashBeamRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const isTransitioningRef = useRef(false);
  const pendingRevealRef = useRef(false);
  const pendingHashRef = useRef<string | null>(null);
  const targetPathRef = useRef<string | null>(null);
  const prevPathnameRef = useRef<string>(pathname);
  const curtainSealedRef = useRef(false);
  const routeArrivedRef = useRef(false);
  const safetyTimerRef = useRef<number | undefined>(undefined);

  const scrollToPendingHash = useCallback(() => {
    const hash = pendingHashRef.current;
    pendingHashRef.current = null;

    if (!hash || hash === 'home') {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (hash === 'contact') {
      const bottomY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (lenis) lenis.scrollTo(bottomY, { immediate: true, force: true });
      else window.scrollTo({ top: bottomY, behavior: 'auto' });
      return;
    }

    const targetEl = document.getElementById(hash);
    if (targetEl) {
      const y = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 78);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: 'auto' });
    }
  }, [lenis]);

  const runReveal = useCallback(() => {
    const overlay = overlayRef.current;
    const topHalf = topHalfRef.current;
    const bottomHalf = bottomHalfRef.current;
    const beam = slashBeamRef.current;
    const flash = flashRef.current;
    const content = contentRef.current;

    if (!overlay || !topHalf || !bottomHalf || !beam) {
      isTransitioningRef.current = false;
      pendingRevealRef.current = false;
      curtainSealedRef.current = false;
      routeArrivedRef.current = false;
      targetPathRef.current = null;
      delete document.documentElement.dataset.navigating;
      return;
    }

    ensureGsapPlugins();
    window.clearTimeout(safetyTimerRef.current);
    pendingRevealRef.current = false;
    curtainSealedRef.current = false;
    routeArrivedRef.current = false;
    targetPathRef.current = null;

    const { width, angleDeg } = getDiagonalKatanaMetrics();
    gsap.set(beam, {
      width,
      rotation: angleDeg,
      scaleX: 0,
      opacity: 0,
      transformOrigin: '100% 50%',
      force3D: true,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { pointerEvents: 'none', visibility: 'hidden' });
        isTransitioningRef.current = false;
        delete document.documentElement.dataset.navigating;
        ScrollTrigger.refresh();
        window.dispatchEvent(new Event('fjw:layout-change'));
      },
    });

    if (content) {
      tl.to(content, { opacity: 0, scale: 0.9, duration: 0.18, ease: 'power3.in' });
    }

    // Play katana sound RIGHT as the solid Top-Right -> Bottom-Left diagonal blade cuts open!
    tl.call(
      () => {
        playKatanaSring();
      },
      undefined,
      '-=0.04',
    ).fromTo(
      beam,
      { scaleX: 0, opacity: 1 },
      { scaleX: 1, opacity: 1, duration: 0.26, ease: 'expo.inOut', force3D: true },
      '<',
    );

    if (flash) {
      tl.fromTo(
        flash,
        { opacity: 0 },
        { opacity: 0.22, duration: 0.1, ease: 'power2.out' },
        '-=0.14',
      ).to(flash, { opacity: 0, duration: 0.18, ease: 'power2.out' });
    }

    tl.to(beam, { opacity: 0, duration: 0.16, ease: 'power2.out' }, '<')
      .to(
        topHalf,
        { xPercent: -102, yPercent: -102, duration: 0.62, ease: 'expo.inOut' },
        '-=0.16',
      )
      .to(
        bottomHalf,
        { xPercent: 102, yPercent: 102, duration: 0.62, ease: 'expo.inOut' },
        '<',
      );
  }, []);

  const tryRevealIfReady = useCallback(() => {
    if (!pendingRevealRef.current) return;
    if (!curtainSealedRef.current || !routeArrivedRef.current) return;

    let frame2 = 0;
    const frame1 = window.requestAnimationFrame(() => {
      frame2 = window.requestAnimationFrame(() => {
        // Swap to a fresh shuffled palette & canvas while the diagonal curtains still seal 100% of the screen
        // -> zero flash, zero double-slash, katana blade opens directly in the new mood!
        shufflePaletteOnDom();
        shuffleBackgroundOnDom();
        ScrollTrigger.refresh();
        scrollToPendingHash();
        runReveal();
      });
    });
    return () => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
    };
  }, [runReveal, scrollToPendingHash]);

  useEffect(() => {
    const didChangePath = prevPathnameRef.current !== pathname;
    prevPathnameRef.current = pathname;

    if (pendingRevealRef.current && targetPathRef.current === pathname) {
      routeArrivedRef.current = true;
      return tryRevealIfReady();
    }

    // Also shuffle cleanly on browser Back/Forward navigation that bypasses TransitionLink
    if (didChangePath && !isTransitioningRef.current) {
      shufflePaletteOnDom();
      shuffleBackgroundOnDom();
    }

    return undefined;
  }, [pathname, tryRevealIfReady]);

  useEffect(() => {
    return () => {
      window.clearTimeout(safetyTimerRef.current);
      delete document.documentElement.dataset.navigating;
    };
  }, []);

  const navigate = useCallback(
    (href: string) => {
      const [rawPath, rawHash] = href.split('#');
      const targetPath = rawPath || '/';
      const targetHash = rawHash || null;

      if (reducedMotion || targetPath === pathname) {
        if (targetPath !== pathname) {
          shufflePaletteOnDom();
          shuffleBackgroundOnDom();
        }
        router.push(href);
        return;
      }

      if (isTransitioningRef.current) return;

      const overlay = overlayRef.current;
      const topHalf = topHalfRef.current;
      const bottomHalf = bottomHalfRef.current;
      const beam = slashBeamRef.current;
      const flash = flashRef.current;
      const content = contentRef.current;
      const ring = ringRef.current;

      if (!overlay || !topHalf || !bottomHalf || !beam) {
        router.push(href);
        return;
      }

      ensureGsapPlugins();
      isTransitioningRef.current = true;
      pendingRevealRef.current = true;
      curtainSealedRef.current = false;
      routeArrivedRef.current = false;
      targetPathRef.current = targetPath;
      pendingHashRef.current = targetHash;

      // Freeze Navbar's history.replaceState so scroll events can NEVER cancel in-flight router.push
      document.documentElement.dataset.navigating = '1';

      gsap.set(overlay, { visibility: 'visible', pointerEvents: 'auto' });
      gsap.set(topHalf, { xPercent: -102, yPercent: -102 });
      gsap.set(bottomHalf, { xPercent: 102, yPercent: 102 });
      gsap.set(beam, { scaleX: 0, opacity: 0 });
      if (flash) gsap.set(flash, { opacity: 0 });
      if (content) gsap.set(content, { opacity: 0, scale: 0.92 });
      if (ring) gsap.set(ring, { scale: 0.7, opacity: 0 });

      const strokes = overlay.querySelectorAll<SVGPathElement>('[data-route-stroke]');
      strokes.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });

      // Start route navigation immediately as curtains close (cuts dev compile wait in half!)
      router.push(href, { scroll: false });

      // Generous fallback timeout ONLY unlocks overlay if navigation genuinely stalls; NEVER teleports to y=0!
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = window.setTimeout(() => {
        if (pendingRevealRef.current) {
          if (window.location.pathname === targetPathRef.current) {
            scrollToPendingHash();
          }
          runReveal();
        }
      }, 4500);

      const tl = gsap.timeline({
        onComplete: () => {
          curtainSealedRef.current = true;
          tryRevealIfReady();
        },
      });

      tl.to(topHalf, { xPercent: 0, yPercent: 0, duration: 0.34, ease: 'expo.inOut' }).to(
        bottomHalf,
        { xPercent: 0, yPercent: 0, duration: 0.34, ease: 'expo.inOut' },
        '<',
      );

      if (content) {
        tl.to(content, { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out' }, '-=0.1');
      }

      if (ring) {
        tl.to(ring, { scale: 1.15, opacity: 0.85, duration: 0.4, ease: 'power2.out' }, '<');
      }

      if (strokes.length > 0) {
        tl.to(
          strokes,
          { strokeDashoffset: 0, duration: 0.45, stagger: 0.08, ease: 'power2.inOut' },
          '<',
        );
      }
    },
    [pathname, reducedMotion, router, runReveal, scrollToPendingHash, tryRevealIfReady],
  );

  return (
    <RouteTransitionContext.Provider value={{ navigate }}>
      {children}

      {/* Theme-Aware Branded Corner-to-Corner Diagonal Katana Curtain Overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
        style={{ visibility: 'hidden' }}
      >
        <div
          ref={topHalfRef}
          className="absolute inset-0 bg-bg will-change-transform"
          style={{ clipPath: 'polygon(0% 0%, 101% 0%, 0% 101%)' }}
        />
        <div
          ref={bottomHalfRef}
          className="absolute inset-0 bg-bg will-change-transform"
          style={{ clipPath: 'polygon(100% -1%, 100% 100%, -1% 100%)' }}
        />
        <div
          ref={flashRef}
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 45% at 50% 50%, var(--accent) 0%, transparent 72%)',
          }}
        />
        {/* Continuous GPU Katana Beam Top-Right -> Bottom-Left (zero dashes, 60fps) */}
        <div
          ref={slashBeamRef}
          className="pointer-events-none absolute right-0 top-0 -mt-6 flex h-12 items-center will-change-transform"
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
                'linear-gradient(180deg, transparent 0%, rgba(var(--accent-rgb), 0.48) 34%, rgba(var(--accent-bright-rgb), 0.85) 50%, rgba(var(--accent-rgb), 0.48) 66%, transparent 100%)',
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

        {/* Theme-Aware Animated FJ Logo Signature */}
        <div
          ref={contentRef}
          className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-6 px-6 text-text opacity-0"
        >
          <div className="relative flex items-center justify-center">
            <div
              ref={ringRef}
              className="pointer-events-none absolute h-28 w-28 rounded-pill border border-accent/45 opacity-0 shadow-[0_0_36px_var(--accent-glow)]"
            />
            <svg width="88" height="88" viewBox="0 0 40 40" fill="none">
              <path
                data-route-stroke
                d="M9 31V9H21M9 19H19"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="square"
              />
              <path
                data-route-stroke
                d="M29 9V24.5C29 28.2 26.8 30.5 23.8 30.5C21.8 30.5 20.4 29.7 19.4 28.6"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="square"
              />
              <path
                data-route-stroke
                d="M4 25.5L36 18.7"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
            federicojw.my.id
          </span>
        </div>
      </div>
    </RouteTransitionContext.Provider>
  );
}

interface TransitionLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  children: ReactNode;
}

export function TransitionLink({ href, onClick, children, ...props }: TransitionLinkProps) {
  const { navigate } = useRouteTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
      return;
    }

    e.preventDefault();
    navigate(href);
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
