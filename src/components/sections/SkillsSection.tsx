'use client';

import { useRef, type PointerEvent } from 'react';
import { useGSAP } from '@gsap/react';
import { Code2, Cpu, Database, Layers, Server, Smartphone, Terminal, Wrench } from 'lucide-react';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Chip } from '@/components/ui/Chip';
import type { SkillGroup } from '@/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ensureGsapPlugins, gsap, MOTION } from '@/lib/gsap';

interface SkillsSectionProps {
  skills: SkillGroup[];
}

const DIRECTIONAL_VECTORS = [
  { x: -72, y: 18, scale: 0.95 }, // Top-Left: glides in from left
  { x: 72, y: 18, scale: 0.95 }, // Top-Right: glides in from right
  { x: -48, y: 60, scale: 0.94 }, // Bottom-Left: glides in diagonally from bottom-left
  { x: 48, y: 60, scale: 0.94 }, // Bottom-Right: glides in diagonally from bottom-right
];

const GROUP_META: Record<string, { subtitle: string; icon: 'layers' | 'server' | 'wrench' | 'cpu' }> =
  {
    'Frontend & Mobile': {
      subtitle: 'Responsive web interfaces, smooth motion, and Flutter mobile apps',
      icon: 'layers',
    },
    'Backend & Database': {
      subtitle: 'APIs, server logic, relational schemas, and cloud data layers',
      icon: 'server',
    },
    'Tools & Workflow': {
      subtitle: 'Version control, UI prototyping, deployment, and daily dev tools',
      icon: 'wrench',
    },
    'Core CS & Engineering': {
      subtitle: 'Algorithmic thinking, system design, and clean architecture',
      icon: 'cpu',
    },
  };

function GroupIcon({ kind }: { kind: 'layers' | 'server' | 'wrench' | 'cpu' }) {
  if (kind === 'server') return <Server size={18} strokeWidth={1.7} aria-hidden="true" />;
  if (kind === 'wrench') return <Wrench size={18} strokeWidth={1.7} aria-hidden="true" />;
  if (kind === 'cpu') return <Cpu size={18} strokeWidth={1.7} aria-hidden="true" />;
  return <Layers size={18} strokeWidth={1.7} aria-hidden="true" />;
}

function MarqueeSkillIcon({ name }: { name: string }) {
  const lower = name.toLowerCase();
  if (lower.includes('flutter')) return <Smartphone size={14} strokeWidth={1.8} aria-hidden="true" />;
  if (lower.includes('sql') || lower.includes('supabase') || lower.includes('database')) {
    return <Database size={14} strokeWidth={1.8} aria-hidden="true" />;
  }
  if (lower.includes('linux') || lower.includes('git') || lower.includes('vercel')) {
    return <Terminal size={14} strokeWidth={1.8} aria-hidden="true" />;
  }
  if (
    lower.includes('go') ||
    lower.includes('api') ||
    lower.includes('node') ||
    lower.includes('python')
  ) {
    return <Server size={14} strokeWidth={1.8} aria-hidden="true" />;
  }
  return <Code2 size={14} strokeWidth={1.8} aria-hidden="true" />;
}

/**
 * Rich Tech Stack & Toolbox Section (F-06):
 * - Dual-row continuous running marquee (NEVER pauses on hover; each hovered pill glows individually!)
 * - Zero moving backdrop-filter layers on marquee pills for buttery 60fps GPU performance
 * - 4 Hover.dev-inspired Outline Cards (crisp offset crimson outline frame + smooth sliding icon fill)
 */
export function SkillsSection({ skills }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      ensureGsapPlugins();

      const cards = sectionRef.current.querySelectorAll<HTMLElement>('[data-skill-card]');
      cards.forEach((card, idx) => {
        const vec = DIRECTIONAL_VECTORS[idx % DIRECTIONAL_VECTORS.length]!;
        gsap.fromTo(
          card,
          { x: vec.x, y: vec.y, scale: vec.scale, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.8,
            delay: (idx % 2) * 0.07,
            ease: MOTION.easeOut,
            clearProps: 'willChange',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              end: 'bottom 14%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  if (skills.length === 0) return null;

  const rowOne = [...(skills[0]?.items ?? []), ...(skills[3]?.items ?? [])];
  const rowTwo = [...(skills[1]?.items ?? []), ...(skills[2]?.items ?? [])];

  const handleCardPointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-label="Tech Stack and Toolbox"
      className="relative flex min-h-[90svh] scroll-mt-16 items-center border-t border-hairline py-20 md:py-24"
    >
      <div className="w-full">
        <div className="container-editorial">
          <SplitReveal text="Tech Stack & Toolbox" as="h2" className="type-h2 text-text" />
          <p className="type-body mt-3 max-w-2xl text-text-muted">
            Core technologies, frameworks, and engineering foundations I use to design and build
            scalable fullstack applications.
          </p>
        </div>

        {/* Continuous Dual-Row Running Tech Marquee (NO pause on hover; individual pill glows brightly!) */}
        <div
          aria-hidden="true"
          className="relative mt-8 space-y-3 overflow-hidden py-2"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          }}
        >
          {/* Row 1 -> glides left continuously */}
          <div className="flex w-max animate-marquee-left gap-3 will-change-transform">
            {[...rowOne, ...rowOne].map((tech, i) => (
              <div
                key={`r1-${tech}-${i}`}
                className="inline-flex cursor-default items-center gap-2.5 rounded-pill border border-hairline bg-bg-elevated/90 px-4 py-2 text-xs font-medium text-text transition-[border-color,background-color,box-shadow,transform,color] duration-250 ease-[var(--ease-ios)] hover:scale-[1.07] hover:border-accent hover:bg-accent-soft hover:text-text hover:shadow-[0_0_24px_var(--accent-glow)]"
              >
                <span className="text-accent-text">
                  <MarqueeSkillIcon name={tech} />
                </span>
                <span className="whitespace-nowrap">{tech}</span>
              </div>
            ))}
          </div>

          {/* Row 2 -> glides right continuously */}
          <div className="flex w-max animate-marquee-right gap-3 will-change-transform">
            {[...rowTwo, ...rowTwo].map((tech, i) => (
              <div
                key={`r2-${tech}-${i}`}
                className="inline-flex cursor-default items-center gap-2.5 rounded-pill border border-hairline bg-bg-elevated/90 px-4 py-2 text-xs font-medium text-text transition-[border-color,background-color,box-shadow,transform,color] duration-250 ease-[var(--ease-ios)] hover:scale-[1.07] hover:border-accent hover:bg-accent-soft hover:text-text hover:shadow-[0_0_24px_var(--accent-glow)]"
              >
                <span className="text-accent-text">
                  <MarqueeSkillIcon name={tech} />
                </span>
                <span className="whitespace-nowrap">{tech}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Interactive Cursor-Spotlight Glass Cards with Top Crimson Highlight Beam */}
        <div className="container-editorial mt-8">
          <div className="grid gap-6 md:grid-cols-2">
            {skills.map((group) => {
              const meta = GROUP_META[group.title] ?? {
                subtitle: 'Production engineering tools',
                icon: 'layers' as const,
              };
              return (
                <article
                  key={group.id}
                  data-skill-card
                  onPointerMove={handleCardPointerMove}
                  className="material-glass group/skill relative overflow-hidden rounded-xl p-6 transition-[transform,border-color,box-shadow] duration-350 ease-[var(--ease-ios)] hover:-translate-y-1 hover:border-accent/80 hover:shadow-[0_22px_54px_-18px_var(--accent-glow)] md:p-7"
                >
                  {/* Dynamic pointer-tracking crimson spotlight (pure CSS vars, 0 React renders) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover/skill:opacity-100"
                    style={{
                      background:
                        'radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(var(--accent-bright-rgb), 0.22) 0%, rgba(var(--accent-rgb), 0.08) 42%, transparent 72%)',
                    }}
                  />

                  {/* Razor-thin top crimson light beam that glides across on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out)] group-hover/skill:scale-x-100 group-hover/skill:opacity-100"
                  />

                  <div className="relative z-10 flex items-start gap-3.5">
                    {/* Dual-layer slide-up icon + bottom-up crimson fill */}
                    <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-accent/35 bg-accent-soft text-accent-text transition-[border-color] duration-350 ease-[var(--ease-ios)] group-hover/skill:border-accent">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 translate-y-[115%] bg-accent opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-ios)] group-hover/skill:translate-y-0 group-hover/skill:opacity-100"
                      />
                      <span className="relative z-10 flex h-full w-full items-center justify-center transition-transform duration-350 ease-[var(--ease-ios)] group-hover/skill:-translate-y-[140%]">
                        <GroupIcon kind={meta.icon} />
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 z-10 flex translate-y-[140%] items-center justify-center text-accent-foreground transition-transform duration-350 ease-[var(--ease-ios)] group-hover/skill:translate-y-0"
                      >
                        <GroupIcon kind={meta.icon} />
                      </span>
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold tracking-tight text-text md:text-xl">
                        {group.title}
                      </h3>
                      <p className="mt-1 text-xs text-text-faint md:text-sm">{meta.subtitle}</p>
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <Chip
                        key={skill}
                        className="border-hairline-strong bg-surface-hover px-3.5 py-1.5 text-sm font-medium text-text"
                      >
                        {skill}
                      </Chip>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
