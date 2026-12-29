'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useGSAP } from '@gsap/react';
import { useLenis } from 'lenis/react';
import { Briefcase } from 'lucide-react';
import { AutoSlider } from '@/components/ui/AutoSlider';
import type { Experience, ExperienceCategory } from '@/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap, MOTION, ScrollTrigger } from '@/lib/gsap';
import { smoothScrollTo } from '@/lib/scroll';

interface ExperienceSectionProps {
  experiences: Experience[];
  categories: ExperienceCategory[];
}

type TabValue = 'all' | ExperienceCategory;

const CATEGORY_LABELS: Record<TabValue, string> = {
  all: 'All',
  work: 'Work',
  organization: 'Organization',
  volunteer: 'Volunteer',
};

/**
 * Scroll-Choreographed Experience Section (F-05, M-09):
 * - Tab switching smoothly realigns scroll to Experience top & refreshes Lenis + ScrollTrigger
 *   so Skills, Education & Contact NEVER lose their trigger positions or vanish!
 * - Staggered intro & outro on sidebar + per-card smooth scroll/switch animations
 */
export function ExperienceSection({ experiences, categories }: ExperienceSectionProps) {
  const [selectedTab, setSelectedTab] = useState<TabValue>('all');
  const [activeCardId, setActiveCardId] = useState<string | null>(experiences[0]?.id ?? null);
  const sectionRef = useRef<HTMLElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const hasSwitchedTabRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const lenis = useLenis();

  const visibleItems = useMemo(() => {
    if (selectedTab === 'all') return experiences;
    return experiences.filter((item) => item.category === selectedTab);
  }, [experiences, selectedTab]);

  // Refresh Lenis, GSAP ScrollTrigger & Navbar cached offsets whenever Experience list height changes
  useEffect(() => {
    ensureGsapPlugins();
    const raf = window.requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event('fjw:layout-change'));
    });
    const timer = window.setTimeout(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event('fjw:layout-change'));
    }, 180);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [selectedTab, visibleItems.length, lenis]);

  // Section-scoped staggered intro & outro for the sticky sidebar
  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current || !sidebarRef.current) return;
      ensureGsapPlugins();

      const sidebarItems =
        sidebarRef.current.querySelectorAll<HTMLElement>('[data-exp-sidebar-item]');
      if (sidebarItems.length > 0) {
        gsap.fromTo(
          sidebarItems,
          { x: -34, y: 20, opacity: 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.06,
            ease: MOTION.easeOut,
            clearProps: 'willChange',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 86%',
              end: 'bottom 14%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      }
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  // Per-card intro/outro on scroll + instant crisp stagger reveal on tab change
  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      ensureGsapPlugins();

      const cards = sectionRef.current.querySelectorAll<HTMLElement>('[data-exp-card]');
      const switched = hasSwitchedTabRef.current;

      cards.forEach((card, idx) => {
        const cardId = card.dataset.expId ?? null;

        if (switched) {
          gsap.fromTo(
            card,
            { y: 28, scale: 0.97, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.55,
              delay: idx * 0.06,
              ease: MOTION.easeOut,
              clearProps: 'willChange',
            },
          );
        } else {
          gsap.fromTo(
            card,
            { y: 56, scale: 0.95, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.75,
              ease: MOTION.easeOut,
              clearProps: 'willChange',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                end: 'bottom 16%',
                toggleActions: 'play reverse play reverse',
              },
            },
          );
        }

        if (cardId) {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 52%',
            end: 'bottom 42%',
            onEnter: () => setActiveCardId(cardId),
            onEnterBack: () => setActiveCardId(cardId),
          });
        }
      });
    },
    {
      scope: sectionRef,
      dependencies: [selectedTab, visibleItems.length, reducedMotion],
      revertOnUpdate: true,
    },
  );

  const tabs: TabValue[] = ['all', ...categories];

  const handleSelectTab = (tab: TabValue) => {
    if (tab === selectedTab) return;
    hasSwitchedTabRef.current = true;
    setSelectedTab(tab);

    const nextFirst =
      tab === 'all'
        ? experiences[0]?.id ?? null
        : experiences.find((item) => item.category === tab)?.id ?? null;
    setActiveCardId(nextFirst);

    // If user was scrolled deep inside Experience (e.g. OSIS), smoothly return to Experience top
    // so shrinking the list never strands the viewport below the section
    if (sectionRef.current) {
      const sectionTop = sectionRef.current.getBoundingClientRect().top + window.scrollY - 88;
      if (window.scrollY > sectionTop + 40) {
        smoothScrollTo(sectionTop, lenis, { duration: 0.65 });
      }
    }
  };

  const handleJumpToCard = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveCardId(id);
    smoothScrollTo(el, lenis, { offset: -112 });
  };

  const updateSplashOrigin = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--splash-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--splash-y', `${e.clientY - rect.top}px`);
  };

  const handleCardPointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-label="My Experience"
      className="relative min-h-[78svh] scroll-mt-20 border-t border-hairline py-[var(--section-py)]"
    >
      <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Left Column */}
        <div ref={sidebarRef} className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <h2 data-exp-sidebar-item className="type-h2 text-text will-change-transform">
            My Experience
          </h2>
          <p
            data-exp-sidebar-item
            className="type-body mt-3 text-text-muted will-change-transform"
          >
            Leadership roles and direct contributions across campus organizations, events, and
            technical productions.
          </p>

          {/* Category Filter Tabs (including Work) */}
          <div
            data-exp-sidebar-item
            role="tablist"
            aria-label="Filter experience by category"
            className="mt-6 flex flex-wrap gap-2 will-change-transform"
          >
            {tabs.map((tab) => {
              const active = selectedTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTab(tab)}
                  onPointerEnter={!active ? updateSplashOrigin : undefined}
                  onPointerMove={!active ? updateSplashOrigin : undefined}
                  className={cn(
                    'group/tab relative min-h-10 cursor-pointer overflow-hidden rounded-pill border px-4 text-xs font-medium tracking-wide',
                    'transition-[border-color,color,transform,box-shadow] duration-300 ease-[var(--ease-ios)]',
                    'hover:-translate-y-0.5 active:scale-[0.97]',
                    active
                      ? 'border-accent bg-accent text-accent-foreground shadow-[0_8px_24px_-6px_var(--accent-glow)]'
                      : 'border-hairline bg-surface text-text-muted hover:border-accent hover:text-accent-foreground hover:shadow-[0_8px_20px_-8px_var(--accent-glow)]',
                  )}
                >
                  {!active ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute h-[260%] w-[260%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-accent opacity-0 transition-[transform,opacity] duration-450 ease-[var(--ease-out)] group-hover/tab:scale-100 group-hover/tab:opacity-100"
                      style={{
                        left: 'var(--splash-x, 50%)',
                        top: 'var(--splash-y, 50%)',
                        aspectRatio: '1 / 1',
                      }}
                    />
                  ) : null}
                  <span className="relative z-10">{CATEGORY_LABELS[tab]}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Role Quick-Jump Index (desktop) */}
          {visibleItems.length > 0 ? (
            <nav
              aria-label="Jump to experience entry"
              className="mt-8 hidden space-y-1.5 border-l border-hairline pl-4 lg:block"
            >
              {visibleItems.map((item) => {
                const isActive = activeCardId === item.id;
                return (
                  <button
                    key={item.id}
                    data-exp-sidebar-item
                    type="button"
                    onClick={() => handleJumpToCard(item.id)}
                    className={cn(
                      'group relative flex w-full cursor-pointer items-center gap-2.5 py-1.5 text-left text-xs transition-colors duration-200 will-change-transform',
                      isActive
                        ? 'font-semibold text-text'
                        : 'text-text-faint hover:text-text-muted',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-1.5 w-1.5 shrink-0 rounded-pill transition-[transform,background-color] duration-200',
                        isActive
                          ? 'scale-125 bg-accent'
                          : 'bg-hairline-strong group-hover:bg-text-muted',
                      )}
                    />
                    <span className="truncate">{item.role}</span>
                  </button>
                );
              })}
            </nav>
          ) : null}
        </div>

        {/* Scrolling Right Column (min-h prevents jarring layout collapse on single-item/empty filter) */}
        <div className="min-h-[420px] space-y-6 lg:col-span-8">
          {visibleItems.length === 0 ? (
            <div data-exp-card className="will-change-transform">
              <div
                onPointerMove={handleCardPointerMove}
                className="material-glass group/exp relative flex flex-col items-start gap-3 overflow-hidden rounded-xl p-8 transition-[transform,border-color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:-translate-y-1 hover:border-accent/80 hover:shadow-[0_22px_54px_-18px_var(--accent-glow)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover/exp:opacity-100"
                  style={{
                    background:
                      'radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(var(--accent-bright-rgb), 0.22) 0%, rgba(var(--accent-rgb), 0.08) 42%, transparent 72%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out)] group-hover/exp:scale-x-100 group-hover/exp:opacity-100"
                />
                <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-md bg-accent-soft text-accent-text">
                  <Briefcase size={18} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h3 className="relative z-10 font-display text-lg font-semibold text-text">
                  Work experience coming soon
                </h3>
                <p className="type-body relative z-10 max-w-lg text-sm text-text-muted">
                  Currently focused on Computer Science studies and shipping practical software
                  projects. Industry internships and engineering roles will appear here as they begin.
                </p>
              </div>
            </div>
          ) : (
            visibleItems.map((item) => {
              const hasImages = item.images.length > 0;
              return (
                <div
                  key={item.id}
                  id={item.id}
                  data-exp-card
                  data-exp-id={item.id}
                  className="will-change-transform"
                >
                  <article
                    onPointerMove={handleCardPointerMove}
                    className="material-glass group/exp relative overflow-hidden rounded-xl p-6 transition-[transform,border-color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:-translate-y-1 hover:border-accent/80 hover:shadow-[0_22px_54px_-18px_var(--accent-glow)] md:p-7"
                  >
                    {/* Dynamic pointer-tracking crimson spotlight (matching Tech Stack cards) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover/exp:opacity-100"
                      style={{
                        background:
                          'radial-gradient(400px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(var(--accent-bright-rgb), 0.22) 0%, rgba(var(--accent-rgb), 0.08) 42%, transparent 72%)',
                      }}
                    />

                    {/* Razor-thin top crimson light beam that glides across on hover */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out)] group-hover/exp:scale-x-100 group-hover/exp:opacity-100"
                    />

                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-hairline/70 pb-3.5">
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-text">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="font-display text-xs font-medium tracking-[0.06em] text-text-muted">
                        {item.start} - {item.end}
                      </span>
                    </div>

                    <div
                      className={cn(
                        'relative z-10 mt-5 grid gap-6',
                        hasImages ? 'md:grid-cols-12 md:items-start' : 'grid-cols-1',
                      )}
                    >
                      <div className={hasImages ? 'md:col-span-7' : undefined}>
                        <h3 className="font-display text-base font-semibold tracking-tight text-text md:text-lg">
                          {item.role}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-text-faint">{item.org}</p>

                        <ul className="mt-4 space-y-2.5">
                          {item.highlights.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-text-muted"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-pill bg-accent"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {hasImages ? (
                        <div className="md:col-span-5">
                          <AutoSlider
                            images={item.images}
                            alt={`${item.role} at ${item.org}`}
                            aspect="16/10"
                            hoverZoom={false}
                          />
                        </div>
                      ) : null}
                    </div>
                  </article>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
