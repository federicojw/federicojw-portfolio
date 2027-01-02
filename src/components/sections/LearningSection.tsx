import { ArrowUpRight, Award, BookOpen, Cpu, GraduationCap, Trophy } from 'lucide-react';
import { AnimatedGpa } from '@/components/motion/AnimatedGpa';
import { Reveal } from '@/components/motion/Reveal';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import type { Credential, Education } from '@/content';

interface LearningSectionProps {
  education: Education[];
  credentials: Credential[];
}

const CS_COURSEWORK = ['Algorithms', 'Data Structures', 'Database Systems', 'Software Engineering'];

function CredentialIcon({ issuer }: { issuer: string }) {
  const lower = issuer.toLowerCase();
  if (lower.includes('nvidia')) return <Cpu size={18} strokeWidth={1.7} aria-hidden="true" />;
  if (lower.includes('pelatihan')) return <Trophy size={18} strokeWidth={1.7} aria-hidden="true" />;
  return <Award size={18} strokeWidth={1.7} aria-hidden="true" />;
}

/**
 * Clean Education & Credentials Section (F-07):
 * - Zero left timeline line/dots (clean architectural cards)
 * - Prominent large GPA badge + Key Coursework slide-fill chips
 * - Dates use crisp "-" separator (2025 - Present, 2022 - 2025)
 * - Smooth sliding icon fills & tactile View certificate buttons
 */
export function LearningSection({ education, credentials }: LearningSectionProps) {
  if (education.length === 0 && credentials.length === 0) return null;

  return (
    <section
      id="learning"
      aria-label="Education and Credentials"
      className="relative flex min-h-[94svh] scroll-mt-16 items-center border-t border-hairline py-24 md:py-28"
    >
      <div className="container-editorial">
        <SplitReveal text="Education & Credentials" as="h2" className="type-h2 text-text" />
        <p className="type-body mt-3 max-w-2xl text-text-muted">
          Academic path in Computer Science paired with verified technical certifications and
          academic achievements.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 5 cols: Clean Academic Cards (zero timeline line or dots) */}
          <div className="space-y-5 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">
              <GraduationCap
                size={16}
                strokeWidth={1.7}
                aria-hidden="true"
                className="text-accent-text"
              />
              <span>Academic Background</span>
            </div>

            <div className="space-y-5">
              {education.map((edu, idx) => (
                <Reveal key={edu.id} delay={idx * 0.08} y={32}>
                  <article className="material-glass group relative rounded-lg p-6 transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_18px_50px_-20px_var(--accent-glow)]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-xs font-semibold tracking-[0.08em] text-accent-text tabular-nums">
                        {edu.start} - {edu.end === 'present' ? 'Present' : edu.end}
                      </span>
                      <span className="text-xs font-medium text-text-faint">{edu.location}</span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-semibold tracking-tight text-text md:text-lg">
                      {edu.program}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-text-muted">{edu.school}</p>

                    {edu.gpa || edu.note ? (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-hairline pt-4">
                        {edu.gpa ? (
                          <div className="inline-flex items-baseline gap-2 rounded-md border border-accent/45 bg-accent-soft px-3.5 py-1.5">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-text-muted">
                              GPA
                            </span>
                            <span className="font-display text-base font-bold tracking-tight text-text md:text-lg">
                              <AnimatedGpa value={edu.gpa} />
                            </span>
                          </div>
                        ) : null}
                        {edu.note ? (
                          <span className="text-xs font-medium text-text-muted">{edu.note}</span>
                        ) : null}
                      </div>
                    ) : null}

                    {idx === 0 ? (
                      <div className="mt-4 border-t border-hairline/60 pt-3.5">
                        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-text-faint">
                          <BookOpen
                            size={12}
                            strokeWidth={1.7}
                            aria-hidden="true"
                            className="text-accent-text"
                          />
                          <span>Key Coursework</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {CS_COURSEWORK.map((course) => (
                            <Chip
                              key={course}
                              className="bg-surface px-2.5 py-1 text-[11px] text-text-muted"
                            >
                              {course}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Right 7 cols: Icon-Badged Certifications & Recognition */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">
              <Award size={16} strokeWidth={1.7} aria-hidden="true" className="text-accent-text" />
              <span>Certifications & Recognition</span>
            </div>

            <div className="space-y-4">
              {credentials.map((cred, idx) => {
                const href = cred.file ?? cred.url;
                return (
                  <Reveal key={cred.id} delay={idx * 0.08} y={32}>
                    <article className="material-glass group/cred relative flex flex-col justify-between gap-4 overflow-hidden rounded-lg p-6 transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_18px_50px_-20px_var(--accent-glow)] sm:flex-row sm:items-center">
                      {/* Pure radial gradient corner sheen (0 blur overhead) */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 opacity-0 transition-opacity duration-350 group-hover/cred:opacity-60"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(var(--accent-rgb), 0.45) 0%, transparent 70%)',
                        }}
                      />

                      <div className="relative z-10 flex min-w-0 items-start gap-4">
                        <span className="relative mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-accent/30 bg-accent-soft text-accent-text transition-[border-color] duration-300 group-hover/cred:border-accent">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 translate-y-[115%] bg-accent opacity-0 transition-[transform,opacity] duration-350 ease-[var(--ease-ios)] group-hover/cred:translate-y-0 group-hover/cred:opacity-100"
                          />
                          <span className="relative z-10 flex h-full w-full items-center justify-center transition-transform duration-350 ease-[var(--ease-ios)] group-hover/cred:-translate-y-[140%]">
                            <CredentialIcon issuer={cred.issuer} />
                          </span>
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 z-10 flex translate-y-[140%] items-center justify-center text-accent-foreground transition-transform duration-350 ease-[var(--ease-ios)] group-hover/cred:translate-y-0"
                          >
                            <CredentialIcon issuer={cred.issuer} />
                          </span>
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-text-faint">
                            <span className="font-semibold text-text">{cred.issuer}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-display text-[11px] uppercase tracking-[0.1em] text-accent-text">
                              {cred.issued}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-text md:text-lg">
                            {cred.title}
                          </h3>
                          {cred.note ? (
                            <p className="mt-1 text-xs leading-relaxed text-text-muted">
                              {cred.note}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {href ? (
                        <Button
                          href={href}
                          external
                          variant="secondary"
                          hoverEffect="splash"
                          size="sm"
                          className="relative z-10 shrink-0 self-start sm:self-center"
                        >
                          View certificate
                          <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
                        </Button>
                      ) : null}
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
