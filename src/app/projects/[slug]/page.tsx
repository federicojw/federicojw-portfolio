import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { HoverSwapText } from '@/components/motion/HoverSwapText';
import { Reveal } from '@/components/motion/Reveal';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { ProjectLinks } from '@/components/project/ProjectLinks';
import { Navbar } from '@/components/sections/Navbar';
import { TransitionLink } from '@/components/system/RouteTransition';
import { BackgroundCanvas } from '@/components/system/BackgroundCanvas';
import { AutoSlider } from '@/components/ui/AutoSlider';
import { Chip } from '@/components/ui/Chip';
import { getProjectBySlug, projects } from '@/content';
import { wrapIndex } from '@/lib/loop';

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return projects.map((project) => ({ slug: project.slug }));
}

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const currentIdx = projects.findIndex((item) => item.slug === project.slug);
  const prevProject =
    projects.length > 1 ? projects[wrapIndex(currentIdx - 1, projects.length)] : undefined;
  const nextProject =
    projects.length > 1 ? projects[wrapIndex(currentIdx + 1, projects.length)] : undefined;

  const galleryImages = project.gallery.length > 0 ? project.gallery : [project.cover];

  const narrativeSections: Array<{ title: string; content?: string }> = [
    { title: 'Overview', content: project.body.overview },
    { title: 'Problem Statement', content: project.body.problem },
    { title: 'Architecture & Implementation', content: project.body.build },
    { title: 'Outcome', content: project.body.outcome },
  ].filter((sec) => Boolean(sec.content));

  const highlights = project.body.highlights ?? [];
  const challenges = project.body.challenges ?? [];

  return (
    <>
      <BackgroundCanvas />
      {/* Identical Shared Navbar as Main Page — automatically highlights Projects */}
      <Navbar />

      <main className="relative z-10 pb-24 pt-28 md:pb-32 md:pt-32">
        <article className="container-editorial">
          {/* Inline Back to Projects pill (lands directly at #work!) */}
          <div className="mb-7 flex flex-wrap items-center gap-4">
            <TransitionLink
              href="/#work"
              className="material-glass group inline-flex min-h-10 items-center gap-2 rounded-pill px-4 text-xs font-medium text-text-muted transition-[border-color,color,transform] duration-250 ease-[var(--ease-ios)] hover:-translate-x-0.5 hover:border-accent hover:text-text"
            >
              <ArrowLeft
                size={15}
                strokeWidth={1.7}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-accent-text"
              />
              <HoverSwapText text="Back to Projects" />
            </TransitionLink>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium uppercase tracking-[0.12em] text-text-muted">
              <span className="font-semibold text-accent-text">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.role}</span>
            </div>
          </div>

          {/* Header & Summary */}
          <div className="max-w-4xl">
            <SplitReveal
              text={project.title}
              as="h1"
              immediate
              className="type-display-lg text-text"
            />

            <p className="type-body-lg mt-5 max-w-2xl text-text-muted">{project.summary}</p>

            {project.links.length > 0 ? (
              <div className="mt-7">
                <ProjectLinks links={project.links} />
              </div>
            ) : null}
          </div>

          {/* Hero Gallery (AutoSlider supports single static image or multi-slide crossfade) */}
          <div className="mt-11 md:mt-14">
            <AutoSlider images={galleryImages} alt={project.title} aspect="16/10" />
          </div>

          {/* Body Grid — Clean Unnumbered Narrative + Highlights left + Stack Sidebar right */}
          <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-10 lg:col-span-8">
              {narrativeSections.map((sec) => (
                <Reveal key={sec.title} y={24}>
                  <section className="border-t border-hairline pt-6">
                    <h2 className="type-h3 text-text">{sec.title}</h2>
                    <p className="type-body mt-3.5 text-text-muted">{sec.content}</p>
                  </section>
                </Reveal>
              ))}

              {highlights.length > 0 ? (
                <Reveal y={24}>
                  <section className="border-t border-hairline pt-6">
                    <div className="flex items-center gap-2.5">
                      <Sparkles
                        size={17}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className="text-accent-text"
                      />
                      <h2 className="type-h3 text-text">Key Features</h2>
                    </div>
                    <ul className="mt-4 space-y-3">
                      {highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-relaxed text-text-muted md:text-base"
                        >
                          <CheckCircle2
                            size={16}
                            strokeWidth={1.8}
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-accent-text"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </Reveal>
              ) : null}

              {challenges.length > 0 ? (
                <Reveal y={24}>
                  <section className="border-t border-hairline pt-6">
                    <h2 className="type-h3 text-text">Engineering Focus</h2>
                    <ul className="mt-4 space-y-3">
                      {challenges.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-relaxed text-text-muted md:text-base"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-pill bg-accent"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </Reveal>
              ) : null}
            </div>

            {/* Clean Info Sidebar (no dates/years) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <div className="material-glass rounded-lg p-6">
                <dl className="space-y-5">
                  <div>
                    <dt className="type-label text-text-faint">Category</dt>
                    <dd className="mt-1 text-sm font-medium text-text">{project.category}</dd>
                  </div>
                  {project.projectType ? (
                    <div className="border-t border-hairline pt-4">
                      <dt className="type-label text-text-faint">Project Type</dt>
                      <dd className="mt-1 text-sm font-medium text-text">{project.projectType}</dd>
                    </div>
                  ) : null}
                  <div className="border-t border-hairline pt-4">
                    <dt className="type-label text-text-faint">Role</dt>
                    <dd className="mt-1 text-sm font-medium text-text">{project.role}</dd>
                  </div>
                  <div className="border-t border-hairline pt-4">
                    <dt className="type-label text-text-faint">Tech Stack</dt>
                    <dd className="mt-2.5 flex flex-wrap gap-2">
                      {project.stack.map((tech) => (
                        <Chip key={tech}>{tech}</Chip>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>

          {/* Prev / Next Project Navigation */}
          {prevProject && nextProject ? (
            <nav
              aria-label="More projects"
              className="mt-20 grid gap-4 border-t border-hairline pt-10 sm:grid-cols-2"
            >
              <TransitionLink
                href={`/projects/${prevProject.slug}`}
                className="material-glass group flex flex-col items-start gap-2 rounded-lg p-6 transition-[border-color,transform] duration-250 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-text-faint">
                  <ArrowLeft
                    size={14}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="transition-transform group-hover:-translate-x-0.5 group-hover:text-accent-text"
                  />
                  Previous project
                </span>
                <span className="font-display text-base font-medium text-text transition-colors group-hover:text-accent-text">
                  {prevProject.title}
                </span>
              </TransitionLink>

              <TransitionLink
                href={`/projects/${nextProject.slug}`}
                className="material-glass group flex flex-col items-end gap-2 rounded-lg p-6 text-right transition-[border-color,transform] duration-250 ease-[var(--ease-ios)] hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-text-faint">
                  Next project
                  <ArrowRight
                    size={14}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5 group-hover:text-accent-text"
                  />
                </span>
                <span className="font-display text-base font-medium text-text transition-colors group-hover:text-accent-text">
                  {nextProject.title}
                </span>
              </TransitionLink>
            </nav>
          ) : null}
        </article>
      </main>
    </>
  );
}
