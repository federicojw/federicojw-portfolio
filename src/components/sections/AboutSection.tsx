'use client';

import type { PointerEvent } from 'react';
import { Code2, Cpu, Globe, GraduationCap, Layers, Smartphone } from 'lucide-react';
import { AnimatedGpa } from '@/components/motion/AnimatedGpa';
import { Reveal } from '@/components/motion/Reveal';
import { SplitReveal } from '@/components/motion/SplitReveal';
import type { Education, Profile } from '@/content';

interface AboutSectionProps {
  profile: Profile;
  primaryEducation?: Education;
}

const FOCUS_META: Record<string, { subtitle: string; icon: 'cpu' | 'layers' | 'mobile' }> = {
  'Software Engineering': { subtitle: 'Systems, algorithms & architecture', icon: 'cpu' },
  'Fullstack Web Development': { subtitle: 'Frontend UI, APIs & databases', icon: 'layers' },
  'Mobile Development': { subtitle: 'Flutter mobile apps', icon: 'mobile' },
};

function FocusIcon({ kind }: { kind: 'cpu' | 'layers' | 'mobile' }) {
  if (kind === 'cpu') return <Cpu size={15} strokeWidth={1.7} aria-hidden="true" />;
  if (kind === 'mobile') return <Smartphone size={15} strokeWidth={1.7} aria-hidden="true" />;
  return <Layers size={15} strokeWidth={1.7} aria-hidden="true" />;
}

/**
 * Clean Editorial About Section (F-04):
 * - Generous section height so adjacent sections never bleed into view
 * - Headline: "Fullstack & Software Engineer"
 * - Elevated Core Focus mini cards with icons + capability descriptions
 */
export function AboutSection({ profile, primaryEducation }: AboutSectionProps) {
  const handleCardPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="about"
      aria-label="About"
      className="relative flex min-h-[88svh] scroll-mt-16 items-center border-t border-hairline py-20 md:py-28"
    >
      <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Headline & Bio */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <SplitReveal
            text="Software & Fullstack Engineer"
            as="h2"
            className="type-h2 text-text"
          />

          <div className="mt-7 space-y-5">
            {profile.bio.map((paragraph, idx) => (
              <Reveal key={idx} delay={idx * 0.06} y={32}>
                <p className={idx === 0 ? 'type-body-lg text-text' : 'type-body text-text-muted'}>
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Right column: Core Focus, Education & Languages Ledger with Tech-Stack Spotlight Hover */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <Reveal delay={0.1} y={36}>
            <div
              onPointerMove={handleCardPointerMove}
              className="material-glass group/about relative overflow-hidden rounded-xl p-6 transition-[transform,border-color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:-translate-y-1 hover:border-accent/80 hover:shadow-[0_22px_54px_-18px_var(--accent-glow)] md:p-7"
            >
              {/* Dynamic pointer-tracking crimson spotlight (matching Tech Stack cards) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover/about:opacity-100"
                style={{
                  background:
                    'radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(var(--accent-bright-rgb), 0.22) 0%, rgba(var(--accent-rgb), 0.08) 42%, transparent 72%)',
                }}
              />

              {/* Razor-thin top crimson light beam that glides across on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out)] group-hover/about:scale-x-100 group-hover/about:opacity-100"
              />

              <dl className="relative z-10 divide-y divide-hairline">
                {/* Elevated Core Focus Cards */}
                <div className="pb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent-text">
                      <Code2 size={16} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <dt className="type-label text-text-faint">Core Focus</dt>
                  </div>

                  <dd className="mt-3.5 space-y-2">
                    {profile.expertise.map((area) => {
                      const meta = FOCUS_META[area] ?? {
                        subtitle: 'Production engineering',
                        icon: 'layers' as const,
                      };
                      return (
                        <div
                          key={area}
                          className="group relative flex items-center gap-3 overflow-hidden rounded-md border border-hairline bg-surface px-3.5 py-2.5 transition-[border-color,transform,box-shadow] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_10px_24px_-10px_var(--accent-glow)]"
                        >
                          {/* Smooth horizontal sweep highlight (hover.dev button style) */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -translate-x-[110%] bg-gradient-to-r from-accent/22 via-accent/10 to-transparent opacity-0 transition-[transform,opacity] duration-400 ease-[var(--ease-out)] group-hover:translate-x-0 group-hover:opacity-100"
                          />
                          <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-bg text-accent-text">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 translate-y-[115%] bg-accent opacity-0 transition-[transform,opacity] duration-300 ease-[var(--ease-ios)] group-hover:translate-y-0 group-hover:opacity-100"
                            />
                            <span className="relative z-10 flex h-full w-full items-center justify-center transition-transform duration-350 ease-[var(--ease-ios)] group-hover:-translate-y-[140%]">
                              <FocusIcon kind={meta.icon} />
                            </span>
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 z-10 flex translate-y-[140%] items-center justify-center text-accent-foreground transition-transform duration-350 ease-[var(--ease-ios)] group-hover:translate-y-0"
                            >
                              <FocusIcon kind={meta.icon} />
                            </span>
                          </span>
                          <div className="relative z-10 min-w-0">
                            <p className="text-sm font-semibold text-text">{area}</p>
                            <p className="text-xs text-text-faint">{meta.subtitle}</p>
                          </div>
                        </div>
                      );
                    })}
                  </dd>
                </div>

                {primaryEducation ? (
                  <div className="flex items-start gap-4 py-5">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent-text">
                      <GraduationCap size={18} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="type-label text-text-faint">Education</dt>
                      <dd className="mt-1.5 text-base font-semibold text-text">
                        {primaryEducation.school} · {primaryEducation.location}
                      </dd>
                      <dd className="mt-1 text-sm text-text-muted">
                        {primaryEducation.program}
                      </dd>
                      {primaryEducation.gpa ? (
                        <dd className="mt-1.5 font-display text-xs font-semibold tracking-wide text-accent-text">
                          GPA <AnimatedGpa value={primaryEducation.gpa} />
                        </dd>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                <div className="flex items-start gap-4 pt-5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-surface text-text">
                    <Globe size={18} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <div className="w-full">
                    <dt className="type-label text-text-faint">Languages</dt>
                    <dd className="mt-2.5 space-y-2.5">
                      {profile.languages.map((lang) => (
                        <div
                          key={lang.name}
                          className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between"
                        >
                          <span className="text-sm font-semibold text-text">{lang.name}</span>
                          <span className="text-xs text-text-muted">{lang.level}</span>
                        </div>
                      ))}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
