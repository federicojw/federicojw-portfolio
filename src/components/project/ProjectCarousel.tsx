'use client';

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Magnetic } from '@/components/motion/Magnetic';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { TransitionLink } from '@/components/system/RouteTransition';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { SocialIcon } from '@/components/ui/SocialIcon';
import type { Project } from '@/content';
import { useLoopIndex } from '@/hooks/useLoopIndex';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap, MOTION } from '@/lib/gsap';

interface ProjectCarouselProps {
  projects: Project[];
}

const AUTO_SLIDE_MS = 4200;
const MANUAL_PAUSE_MS = 6000;

/**
 * Full-Width Horizontal Loop Projects Carousel (F-03, M-08):
 * - Section titled "Projects", active project title positioned ABOVE the landscape card
 * - Larger center landscape card (max 820px) + blurred side neighbors
 * - Left & Right arrows anchored at the far left & right edges of the screen
 * - Auto-slides every ~4.2s; clicking arrows/dots/swiping pauses auto-slide for 6s then resumes
 * - Clean borderless typography ("lepas", no boxed border around details)
 */
export function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const router = useRouter();
  const { prev, active, next, canLoop, direction, goNext, goPrev, goTo } = useLoopIndex(
    projects.length,
  );
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const leftCardWrapRef = useRef<HTMLDivElement>(null);
  const rightCardWrapRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const headerInfoRef = useRef<HTMLDivElement>(null);
  const bottomInfoRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);
  const hasInteracted = useRef(false);
  const pausedRef = useRef(false);
  const pauseTimerRef = useRef<number | undefined>(undefined);

  const pauseAutoSlide = () => {
    pausedRef.current = true;
    window.clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = window.setTimeout(() => {
      pausedRef.current = false;
    }, MANUAL_PAUSE_MS);
  };

  useEffect(() => {
    return () => window.clearTimeout(pauseTimerRef.current);
  }, []);

  // Pre-warm active project detail route so clicking "View project details" resolves instantly
  useEffect(() => {
    const slug = projects[active]?.slug;
    if (slug) {
      router.prefetch(`/projects/${slug}`);
    }
  }, [active, projects, router]);

  // Auto-advance every ~4.2s; resumes automatically 6s after manual arrow/swipe interaction
  useEffect(() => {
    if (!canLoop || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      goNext();
    }, AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [canLoop, goNext, reducedMotion]);

  const handleManualNext = () => {
    pauseAutoSlide();
    goNext();
  };

  const handleManualPrev = () => {
    pauseAutoSlide();
    goPrev();
  };

  const handleManualGoTo = (idx: number) => {
    pauseAutoSlide();
    goTo(idx);
  };

  // Jitter-inspired stacked-to-center fan-out intro & collapse-back outro on scroll
  useGSAP(
    () => {
      if (reducedMotion || !stageRef.current) return;
      ensureGsapPlugins();

      const fanTl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 86%',
          end: 'bottom 16%',
          toggleActions: 'play reverse play reverse',
        },
      });

      if (activeCardRef.current) {
        fanTl.fromTo(
          activeCardRef.current,
          { y: 56, scale: 0.84, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: MOTION.easeOut },
          0,
        );
      }

      if (leftCardWrapRef.current) {
        fanTl.fromTo(
          leftCardWrapRef.current,
          { x: 180, scale: 0.68, opacity: 0 },
          { x: 0, scale: 1, opacity: 1, duration: 0.82, ease: MOTION.easeOut },
          0.14,
        );
      }

      if (rightCardWrapRef.current) {
        fanTl.fromTo(
          rightCardWrapRef.current,
          { x: -180, scale: 0.68, opacity: 0 },
          { x: 0, scale: 1, opacity: 1, duration: 0.82, ease: MOTION.easeOut },
          0.14,
        );
      }

      if (bottomInfoRef.current) {
        fanTl.fromTo(
          bottomInfoRef.current,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: MOTION.easeOut },
          0.18,
        );
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  // GSAP Slide + Zoom + Unblur transition on carousel index change
  useGSAP(
    () => {
      if (!hasInteracted.current) {
        hasInteracted.current = true;
        return;
      }
      if (reducedMotion) return;
      ensureGsapPlugins();

      if (activeCardRef.current) {
        gsap.fromTo(
          activeCardRef.current,
          {
            x: direction * 90,
            scale: 0.9,
            opacity: 0.35,
            filter: 'blur(6px)',
          },
          {
            x: 0,
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.72,
            ease: 'power3.out',
            overwrite: 'auto',
            clearProps: 'transform,filter',
          },
        );
      }

      const infoTargets = [headerInfoRef.current, bottomInfoRef.current].filter(Boolean);
      if (infoTargets.length > 0) {
        gsap.fromTo(
          infoTargets,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            ease: MOTION.easeOut,
            overwrite: 'auto',
            clearProps: 'transform',
          },
        );
      }
    },
    { scope: rootRef, dependencies: [active, direction, reducedMotion] },
  );

  // Subtle 3D tilt on active center card (fine pointer desktop only)
  useGSAP(
    () => {
      const card = tiltRef.current;
      if (!card || !pointerFine || reducedMotion) return;

      const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' });

      const onMove = (e: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        rotY(px * 6);
        rotX(-py * 4.5);
      };

      const onLeave = () => {
        rotX(0);
        rotY(0);
      };

      card.addEventListener('pointermove', onMove as unknown as EventListener);
      card.addEventListener('pointerleave', onLeave);
      return () => {
        card.removeEventListener('pointermove', onMove as unknown as EventListener);
        card.removeEventListener('pointerleave', onLeave);
      };
    },
    { scope: rootRef, dependencies: [pointerFine, reducedMotion, active] },
  );

  if (projects.length === 0) return null;

  const activeProject = projects[active]!;
  const prevProject = prev !== null ? projects[prev] : null;
  const nextProject = next !== null ? projects[next] : null;
  const primaryExternal = activeProject.links.find((l) => l.kind !== 'github');
  const githubLink = activeProject.links.find((l) => l.kind === 'github');

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!canLoop) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleManualNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleManualPrev();
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!canLoop) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    dragStartX.current = e.clientX;
    didDrag.current = false;
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(deltaX) >= 48) {
      didDrag.current = true;
      if (deltaX < 0) handleManualNext();
      else handleManualPrev();
    }
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="outline-none focus-visible:outline-none"
    >
      {/* Section Heading + Active Project Title ABOVE the showcase */}
      <div className="container-editorial text-center">
        <SplitReveal text="Things I've Built" as="h2" className="type-h2 text-text" />

        <div ref={headerInfoRef} className="mt-2 space-y-0.5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-faint">
            <span className="text-accent-text">{activeProject.category}</span>
            <span aria-hidden="true">·</span>
            <span>{activeProject.role}</span>
          </div>
          <h3 className="font-display text-lg font-semibold tracking-tight text-text sm:text-xl">
            {activeProject.title}
          </h3>
        </div>
      </div>

      {/* Horizontal Stage: Slightly larger card + arrows hugging closer + Jitter fan-out */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative mt-3 overflow-x-clip py-2 select-none md:mt-3.5"
      >
        <div className="relative mx-auto max-w-[1140px] px-14 md:px-20">
          {/* Left & Right Executive Zoom + Radial Crimson Bloom + Dual-Slide Arrow Buttons */}
          {canLoop ? (
            <>
              <div className="absolute left-2 top-1/2 z-30 -translate-y-1/2 md:left-4 lg:left-6">
                <Magnetic strength={7}>
                  <button
                    type="button"
                    aria-label="Previous project"
                    title="Previous project"
                    onClick={handleManualPrev}
                    className="material-glass group/arrow relative inline-flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-pill text-text shadow-xl transition-[transform,border-color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:scale-[1.16] hover:border-accent hover:shadow-[0_0_32px_var(--accent-glow)] active:scale-[0.9] md:h-13 md:w-13"
                  >
                    {/* Radial crimson bloom from center */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 scale-0 rounded-pill bg-accent opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-out)] group-hover/arrow:scale-100 group-hover/arrow:opacity-100"
                    />
                    {/* Dual-layer horizontal chevron glide (left out -> right in) */}
                    <span className="relative z-10 inline-flex h-6 w-6 items-center justify-center overflow-hidden">
                      <ChevronLeft
                        size={22}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className="transition-transform duration-350 ease-[var(--ease-ios)] group-hover/arrow:-translate-x-[150%]"
                      />
                      <ChevronLeft
                        size={22}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className="absolute translate-x-[150%] text-accent-foreground transition-transform duration-350 ease-[var(--ease-ios)] group-hover/arrow:translate-x-0"
                      />
                    </span>
                  </button>
                </Magnetic>
              </div>
              <div className="absolute right-2 top-1/2 z-30 -translate-y-1/2 md:right-4 lg:right-6">
                <Magnetic strength={7}>
                  <button
                    type="button"
                    aria-label="Next project"
                    title="Next project"
                    onClick={handleManualNext}
                    className="material-glass group/arrow relative inline-flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-pill text-text shadow-xl transition-[transform,border-color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:scale-[1.16] hover:border-accent hover:shadow-[0_0_32px_var(--accent-glow)] active:scale-[0.9] md:h-13 md:w-13"
                  >
                    {/* Radial crimson bloom from center */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 scale-0 rounded-pill bg-accent opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-out)] group-hover/arrow:scale-100 group-hover/arrow:opacity-100"
                    />
                    {/* Dual-layer horizontal chevron glide (right out -> left in) */}
                    <span className="relative z-10 inline-flex h-6 w-6 items-center justify-center overflow-hidden">
                      <ChevronRight
                        size={22}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className="transition-transform duration-350 ease-[var(--ease-ios)] group-hover/arrow:translate-x-[150%]"
                      />
                      <ChevronRight
                        size={22}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className="absolute -translate-x-[150%] text-accent-foreground transition-transform duration-350 ease-[var(--ease-ios)] group-hover/arrow:translate-x-0"
                      />
                    </span>
                  </button>
                </Magnetic>
              </div>
            </>
          ) : null}

          <div className="relative flex items-center justify-center [perspective:1200px]">
            {/* Ambient red backlight glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-56 w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-pill opacity-35 blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, var(--accent-glow) 0%, transparent 72%)',
              }}
            />

            {/* Left blurred neighbor (fans out from center) */}
            {prevProject ? (
              <div
                ref={leftCardWrapRef}
                className="hidden md:block md:w-[24%] max-w-[260px] shrink-0 -mr-8 lg:-mr-10 z-10 will-change-transform"
              >
                <button
                  type="button"
                  onClick={handleManualPrev}
                  aria-label={`View previous project: ${prevProject.title}`}
                  className={cn(
                    'block w-full cursor-pointer',
                    'origin-right scale-[0.82] opacity-50 blur-[6px]',
                    'transition-[opacity,transform,filter] duration-500 ease-[var(--ease-ios)]',
                    'hover:opacity-75 hover:blur-[2px] hover:scale-[0.86]',
                  )}
                >
                  <MediaFrame
                    src={prevProject.cover}
                    alt={prevProject.title}
                    aspect="16/10"
                    hoverZoom={false}
                  />
                </button>
              </div>
            ) : null}

            {/* Slightly Enlarged Center Active Landscape Card */}
            <div
              ref={activeCardRef}
              className="relative z-20 w-full max-w-[475px] shrink-0 md:w-[48%] lg:w-[46%] will-change-transform"
            >
              <div ref={tiltRef} className="will-change-transform [transform-style:preserve-3d]">
                <TransitionLink
                  href={`/projects/${activeProject.slug}`}
                  onClick={(e) => {
                    if (didDrag.current) {
                      e.preventDefault();
                      didDrag.current = false;
                    }
                  }}
                  aria-label={`View project details for ${activeProject.title}`}
                  className="group/card block rounded-lg focus-visible:outline-none"
                >
                  <MediaFrame
                    src={activeProject.cover}
                    alt={activeProject.title}
                    aspect="16/10"
                    active
                    hudCorners
                    className={cn(
                      'transition-[border-color,box-shadow,transform] duration-500 ease-[var(--ease-out)]',
                      'group-hover/card:border-accent',
                      'group-hover/card:shadow-[0_0_0_1px_var(--accent),0_24px_80px_-14px_var(--accent-glow)]',
                    )}
                  />
                </TransitionLink>
              </div>
            </div>

            {/* Right blurred neighbor (fans out from center) */}
            {nextProject ? (
              <div
                ref={rightCardWrapRef}
                className="hidden md:block md:w-[24%] max-w-[260px] shrink-0 -ml-8 lg:-ml-10 z-10 will-change-transform"
              >
                <button
                  type="button"
                  onClick={handleManualNext}
                  aria-label={`View next project: ${nextProject.title}`}
                  className={cn(
                    'block w-full cursor-pointer',
                    'origin-left scale-[0.82] opacity-50 blur-[6px]',
                    'transition-[opacity,transform,filter] duration-500 ease-[var(--ease-ios)]',
                    'hover:opacity-75 hover:blur-[2px] hover:scale-[0.86]',
                  )}
                >
                  <MediaFrame
                    src={nextProject.cover}
                    alt={nextProject.title}
                    aspect="16/10"
                    hoverZoom={false}
                  />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Free, Borderless Project Summary, Stack & CTAs Below */}
      <div className="container-editorial mt-2.5 md:mt-3">
        <div
          ref={bottomInfoRef}
          className="mx-auto flex max-w-2xl flex-col items-center gap-2.5 text-center"
        >
          <p className="text-sm leading-relaxed text-text-muted md:text-base">
            {activeProject.summary}
          </p>

          <div className="flex flex-wrap justify-center gap-1.5">
            {activeProject.stack.map((tech) => (
              <Chip key={tech} className="bg-bg/70 px-3 py-1 text-xs text-text">
                {tech}
              </Chip>
            ))}
          </div>

          <div className="mt-0.5 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <TransitionLink
                href={`/projects/${activeProject.slug}`}
                className="group/btn relative inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-pill border border-transparent bg-text px-5 text-sm font-medium tracking-tight text-bg transition-[transform,color,box-shadow] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:text-accent-foreground hover:shadow-[0_12px_28px_-8px_var(--accent-glow)] active:scale-[0.97]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-6 inset-y-0 -translate-x-[115%] skew-x-[-14deg] bg-accent opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-out)] group-hover/btn:translate-x-0 group-hover/btn:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-y-2 left-0 w-10 -translate-x-[260%] skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 transition-[transform,opacity] duration-550 ease-[var(--ease-out)] group-hover/btn:translate-x-[680%] group-hover/btn:opacity-100"
                />
                <span className="relative z-10 inline-flex items-center gap-2">
                  View project details
                  <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </TransitionLink>
            </Magnetic>
            {primaryExternal ? (
              <Magnetic>
                <Button href={primaryExternal.href} variant="secondary" hoverEffect="splash" size="sm">
                  {primaryExternal.label ?? 'Visit live site'}
                  <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                </Button>
              </Magnetic>
            ) : null}
            {githubLink ? (
              <Magnetic>
                <Button href={githubLink.href} variant="secondary" hoverEffect="splash" size="sm">
                  <SocialIcon kind="github" size={14} />
                  {githubLink.label ?? 'GitHub'}
                </Button>
              </Magnetic>
            ) : null}
          </div>

          {/* Centered iOS pill indicators */}
          {canLoop ? (
            <div className="mt-1 flex items-center gap-2" role="tablist" aria-label="Choose project">
              {projects.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={`Show ${project.title}`}
                  onClick={() => handleManualGoTo(idx)}
                  className={cn(
                    'h-2 cursor-pointer rounded-pill transition-[width,background-color] duration-300 ease-[var(--ease-ios)]',
                    idx === active
                      ? 'w-8 bg-accent'
                      : 'w-2 bg-hairline-strong hover:bg-text-muted',
                  )}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
