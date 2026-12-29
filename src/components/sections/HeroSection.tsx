'use client';

import { useRef, type MouseEvent } from 'react';
import { useGSAP } from '@gsap/react';
import { useLenis } from 'lenis/react';
import { ArrowUpRight, Download } from 'lucide-react';
import { Magnetic } from '@/components/motion/Magnetic';
import { Button } from '@/components/ui/Button';
import { SocialIcon } from '@/components/ui/SocialIcon';
import type { Profile, Social } from '@/content';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap, MOTION } from '@/lib/gsap';
import { smoothScrollTo } from '@/lib/scroll';

interface HeroSectionProps {
  profile: Profile;
  heroSocials: Social[];
}

/**
 * Commanding Hero Section (F-02):
 * - Synced directional slide-in intro triggered right as the Loader curtains open
 * - Dramatic directional split outro when scrolling down (left text slides left, portrait slides right)
 * - Laser-scanner red dot sweeps across the role text, erasing and revealing each role smoothly
 * - Rich multi-layered iOS Red rim lighting behind cutout portrait (no diagonal line)
 * - Brand-colored social hovers (GitHub monochrome, LinkedIn #0A66C2) & "Download Resume" CTA
 */
export function HeroSection({ profile, heroSocials }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentPlaneRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitPlaneRef = useRef<HTMLDivElement>(null);
  const portraitParallaxRef = useRef<HTMLDivElement>(null);
  const roleDotRef = useRef<HTMLSpanElement>(null);
  const roleBurstRef = useRef<HTMLSpanElement>(null);
  const roleTextRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();
  const lenis = useLenis();

  // Intro synced to Loader open + Scroll Outro/Re-Intro + Laser Scanner Role Dot Loop
  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      ensureGsapPlugins();

      const leftItems = sectionRef.current.querySelectorAll<HTMLElement>('[data-hero-left]');
      const rightEl = portraitWrapRef.current;

      // Stage initial offscreen positions for crisp directional entrance
      gsap.set(leftItems, { x: -56, y: 20, opacity: 0 });
      if (rightEl) {
        gsap.set(rightEl, { x: 72, scale: 0.92, opacity: 0 });
      }

      let introPlayed = false;
      const playIntro = () => {
        if (introPlayed) return;
        introPlayed = true;

        gsap.to(leftItems, {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.08,
          ease: MOTION.easeOut,
          clearProps: 'willChange',
        });

        if (rightEl) {
          gsap.to(rightEl, {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 1.05,
            delay: 0.1,
            ease: MOTION.easeOut,
            clearProps: 'willChange',
          });
        }
      };

      const onLoaderOpen = () => playIntro();
      window.addEventListener('fjw:loader-open', onLoaderOpen, { once: true });
      window.addEventListener('fjw:loader-complete', onLoaderOpen, { once: true });
      // Fallback if page loaded without loader (e.g. route navigation back to Home)
      const fallbackTimer = window.setTimeout(playIntro, 1850);

      // Unmistakable directional split scroll outro (and reverse intro on scroll back up!)
      if (contentPlaneRef.current) {
        gsap.fromTo(
          contentPlaneRef.current,
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: -64,
            y: -36,
            scale: 0.94,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom 22%',
              scrub: 0.55,
            },
          },
        );
      }

      if (portraitPlaneRef.current) {
        gsap.fromTo(
          portraitPlaneRef.current,
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: 64,
            y: -28,
            scale: 0.91,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom 22%',
              scrub: 0.55,
            },
          },
        );
      }

      // Laser-scanner red dot sweeps left -> right erasing text, pops in a silent mini BOOM, then respawns at start!
      const dotEl = roleDotRef.current;
      const burstEl = roleBurstRef.current;
      const textEl = roleTextRef.current;
      const roles = profile.roleCycle;
      let scannerTl: gsap.core.Timeline | undefined;

      if (dotEl && textEl && roles.length > 1) {
        let currentIdx = 0;
        textEl.textContent = roles[0]!;
        gsap.set(textEl, { clipPath: 'inset(0 0% 0 0)' });

        const flashEl = burstEl?.querySelector<HTMLElement>('[data-boom-flash]') ?? null;
        const ringEl = burstEl?.querySelector<HTMLElement>('[data-boom-ring]') ?? null;
        const ringOuterEl = burstEl?.querySelector<HTMLElement>('[data-boom-ring-outer]') ?? null;
        const sparkEls = burstEl
          ? Array.from(burstEl.querySelectorAll<HTMLElement>('[data-boom-spark]'))
          : [];

        const runCycle = () => {
          const textWidth = textEl.offsetWidth || 280;
          const nextIdx = (currentIdx + 1) % roles.length;
          const sweepX = textWidth + 16;

          scannerTl = gsap.timeline({
            onComplete: () => {
              currentIdx = nextIdx;
              runCycle();
            },
          });

          // 1. Hold readable -> sweep left to right erasing the current role
          scannerTl
            .to({}, { duration: 2.5 })
            .to(dotEl, {
              x: sweepX,
              scale: 1.25,
              duration: 0.56,
              ease: 'power3.inOut',
            })
            .to(
              textEl,
              {
                clipPath: 'inset(0 0% 0 100%)',
                duration: 0.56,
                ease: 'power3.inOut',
              },
              '<',
            )
            // 2. Vivid silent theme-aware BOOM burst right at the end of the sweep!
            .call(() => {
              if (burstEl) gsap.set(burstEl, { x: sweepX });
              if (flashEl) gsap.set(flashEl, { scale: 0.35, opacity: 1 });
              if (ringEl) gsap.set(ringEl, { scale: 0.3, opacity: 1 });
              if (ringOuterEl) gsap.set(ringOuterEl, { scale: 0.25, opacity: 0.9 });
              sparkEls.forEach((el) => gsap.set(el, { x: 0, y: 0, scale: 1.15, opacity: 1 }));
            })
            .to(dotEl, {
              scale: 1.85,
              duration: 0.08,
              ease: 'power2.out',
            })
            .to(dotEl, {
              scale: 0,
              opacity: 0,
              duration: 0.14,
              ease: 'power3.in',
            });

          if (flashEl) {
            scannerTl.to(
              flashEl,
              {
                scale: 3.4,
                opacity: 0,
                duration: 0.34,
                ease: 'expo.out',
              },
              '<',
            );
          }

          if (ringEl) {
            scannerTl.to(
              ringEl,
              {
                scale: 4.2,
                opacity: 0,
                duration: 0.42,
                ease: 'expo.out',
              },
              '<',
            );
          }

          if (ringOuterEl) {
            scannerTl.to(
              ringOuterEl,
              {
                scale: 5.0,
                opacity: 0,
                duration: 0.48,
                ease: 'expo.out',
              },
              '<+0.04',
            );
          }

          if (sparkEls.length > 0) {
            sparkEls.forEach((spark, idx) => {
              const angle = (idx / sparkEls.length) * Math.PI * 2 + 0.28;
              const dist = idx % 2 === 0 ? 38 : 26;
              scannerTl?.to(
                spark,
                {
                  x: Math.cos(angle) * dist,
                  y: Math.sin(angle) * dist,
                  scale: 0,
                  opacity: 0,
                  duration: 0.44,
                  ease: 'expo.out',
                },
                '<',
              );
            });
          }

          // 3. Brief pause -> swap role & respawn dot cleanly back at x: 0 with spring pop-in
          scannerTl
            .call(() => {
              textEl.textContent = roles[nextIdx]!;
              gsap.set(textEl, { clipPath: 'inset(0 100% 0 0)' });
              gsap.set(dotEl, { x: 0, scale: 0, opacity: 0 });
              if (burstEl) gsap.set(burstEl, { x: 0 });
              if (ringEl) gsap.set(ringEl, { scale: 0.2, opacity: 0.7 });
            })
            .to(dotEl, {
              scale: 1,
              opacity: 1,
              duration: 0.34,
              ease: 'back.out(2.4)',
            });

          if (ringEl) {
            scannerTl.to(
              ringEl,
              {
                scale: 1.9,
                opacity: 0,
                duration: 0.32,
                ease: 'power2.out',
              },
              '<',
            );
          }

          // 4. Reveal the new role cleanly from left -> right
          scannerTl.to(
            textEl,
            {
              clipPath: 'inset(0 0% 0 0)',
              duration: 0.56,
              ease: 'power3.out',
            },
            '-=0.16',
          );
        };

        runCycle();
      }

      return () => {
        window.clearTimeout(fallbackTimer);
        window.removeEventListener('fjw:loader-open', onLoaderOpen);
        window.removeEventListener('fjw:loader-complete', onLoaderOpen);
        scannerTl?.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion, profile.roleCycle] },
  );

  // Subtle pointer depth on isolated inner parallax wrapper (NEVER conflicts with ScrollTrigger!)
  useGSAP(
    () => {
      const section = sectionRef.current;
      const parallax = portraitParallaxRef.current;
      if (!section || !parallax || !pointerFine || reducedMotion) return;

      const xTo = gsap.quickTo(parallax, 'x', { duration: 0.75, ease: 'power3.out' });
      const yTo = gsap.quickTo(parallax, 'y', { duration: 0.75, ease: 'power3.out' });

      const onMove = (e: PointerEvent) => {
        if (window.scrollY > 160) return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(-nx * 12);
        yTo(-ny * 8);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      section.addEventListener('pointermove', onMove, { passive: true });
      section.addEventListener('pointerleave', onLeave, { passive: true });
      return () => {
        section.removeEventListener('pointermove', onMove);
        section.removeEventListener('pointerleave', onLeave);
      };
    },
    { scope: sectionRef, dependencies: [pointerFine, reducedMotion] },
  );

  const handleScrollToWork = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('work');
    if (!target) return;
    e.preventDefault();
    smoothScrollTo(target, lenis, { offset: -78 });
  };

  const [firstName, ...restName] = profile.name.split(' ');
  const lastName = restName.join(' ');

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-[100svh] items-center pb-8 pt-20 md:pb-10 md:pt-22"
    >
      <div className="container-editorial grid items-center gap-8 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Name, Laser-Scanner Role Dot, Summary, CTAs & Socials */}
        <div
          ref={contentPlaneRef}
          className="flex flex-col items-start will-change-transform lg:col-span-6"
        >
          <h1 data-hero-left className="type-display-lg text-text">
            <span className="block">{firstName}</span>
            {lastName ? <span className="block text-text-muted">{lastName}</span> : null}
          </h1>

          {/* Glowing Laser-Scanner Red Dot + Silent Mini BOOM Burst + Respawn Reveal */}
          <div
            data-hero-left
            className="relative mt-5 inline-flex items-center gap-3.5 py-1"
            aria-label={`Role: ${profile.role}`}
          >
            {/* Vivid theme-aware silent shockwave + glowing flash + 10 radial sparks */}
            <span
              ref={roleBurstRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1.5 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 will-change-transform"
            >
              <span
                data-boom-flash
                className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 will-change-transform"
                style={{
                  background:
                    'radial-gradient(circle, rgba(var(--accent-bright-rgb), 0.95) 0%, rgba(var(--accent-rgb), 0.72) 48%, transparent 76%)',
                }}
              />
              <span
                data-boom-ring
                className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 opacity-0 will-change-transform"
                style={{
                  borderColor: 'rgb(var(--accent-bright-rgb))',
                  boxShadow: '0 0 18px 3px rgba(var(--accent-bright-rgb), 0.72)',
                }}
              />
              <span
                data-boom-ring-outer
                className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-accent opacity-0 will-change-transform"
                style={{
                  boxShadow: '0 0 14px 2px var(--accent-glow)',
                }}
              />
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => (
                <span
                  key={idx}
                  data-boom-spark
                  className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 will-change-transform"
                  style={{
                    backgroundColor:
                      idx % 2 === 0 ? 'rgb(var(--accent-bright-rgb))' : 'var(--accent)',
                    boxShadow: '0 0 10px 1px rgba(var(--accent-bright-rgb), 0.9)',
                  }}
                />
              ))}
            </span>

            <span
              ref={roleDotRef}
              aria-hidden="true"
              className="relative z-10 h-3 w-3 shrink-0 rounded-pill bg-accent shadow-[0_0_16px_2px_var(--accent-glow)] will-change-transform"
            />
            <span
              ref={roleTextRef}
              className="inline-block whitespace-nowrap font-display text-lg font-medium tracking-tight text-text will-change-[clip-path] sm:text-xl md:text-2xl"
            >
              {profile.role}
            </span>
          </div>

          <p data-hero-left className="type-body-lg mt-4 max-w-xl text-text-muted">
            {profile.heroLine}
          </p>

          {/* Enlarged Primary Actions + Brand-Colored Social Buttons with Tactile Hover Lift */}
          <div data-hero-left className="mt-8 flex flex-wrap items-center gap-3.5">
            <Magnetic>
              <Button
                href="#work"
                onClick={handleScrollToWork}
                variant="primary"
                size="lg"
                className="min-h-[54px] px-7 text-[15px] font-semibold transition-[transform,box-shadow,color] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-8px_var(--accent-glow)]"
              >
                View projects
                <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
              </Button>
            </Magnetic>
            <Magnetic>
              <Button
                href={profile.cvFile}
                variant="secondary"
                size="lg"
                download
                className="min-h-[54px] px-7 text-[15px] font-semibold transition-[transform,border-color,background-color,box-shadow] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_12px_30px_-10px_var(--accent-glow)]"
              >
                <Download size={17} strokeWidth={1.8} aria-hidden="true" />
                Download Resume
              </Button>
            </Magnetic>
            <div className="flex items-center gap-2.5 pl-0.5">
              {heroSocials.map((social) => {
                const isLinkedin = social.kind === 'linkedin';
                return (
                  <Magnetic key={social.id} strength={6}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className={cn(
                        'group relative inline-flex h-[54px] w-[54px] items-center justify-center overflow-hidden rounded-pill border border-hairline bg-surface text-text',
                        'transition-[transform,border-color,color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:-translate-y-0.5 active:scale-[0.95]',
                        isLinkedin
                          ? 'hover:border-[#1884FF] hover:text-white hover:shadow-[0_14px_34px_-6px_rgba(24,132,255,0.72)]'
                          : 'hover:border-text hover:text-bg hover:shadow-[0_14px_34px_-6px_rgba(255,255,255,0.4)]',
                      )}
                    >
                      {/* Prismic #16 bottom-up brand color fill */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'pointer-events-none absolute inset-0 translate-y-[115%] opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-ios)] group-hover:translate-y-0 group-hover:opacity-100',
                          isLinkedin ? 'bg-[#1884FF]' : 'bg-text',
                        )}
                      />
                      <span className="social-icon-3d relative z-10 inline-flex items-center justify-center">
                        <SocialIcon kind={social.kind} size={22} />
                      </span>
                    </a>
                  </Magnetic>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Enlarged Cutout Portrait with Rich iOS Red Rim Lighting (no red line) */}
        <div
          ref={portraitWrapRef}
          className="relative mx-auto flex w-full max-w-[380px] items-end justify-center will-change-transform sm:max-w-[440px] lg:col-span-6 lg:max-w-[540px]"
        >
          <div ref={portraitPlaneRef} className="relative w-full will-change-transform">
            <div ref={portraitParallaxRef} className="relative w-full will-change-transform">
              {/* Pure GPU radial-gradient deep crimson studio backlight (#8B0D1A) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-12 -bottom-6 -top-8 -z-10"
                style={{
                  background:
                    'radial-gradient(ellipse 56% 58% at 54% 48%, rgba(var(--accent-bright-rgb), 0.52) 0%, rgba(var(--accent-rgb), 0.24) 44%, transparent 74%)',
                }}
              />

              {/* Full-fit enlarged transparent cutout with gentle bottom feather mask */}
              <div
                className="relative mx-auto flex aspect-[4/5] max-h-[580px] w-full items-end justify-center"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 84%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 84%, transparent 100%)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.photo}
                  alt={profile.name}
                  loading="eager"
                  decoding="sync"
                  className="h-full w-full object-contain object-bottom drop-shadow-[0_18px_46px_var(--accent-glow)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
