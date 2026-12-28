import { ProjectCarousel } from '@/components/project/ProjectCarousel';
import type { Project } from '@/content';

interface WorkSectionProps {
  projects: Project[];
}

export function WorkSection({ projects }: WorkSectionProps) {
  if (projects.length === 0) return null;

  return (
    <section
      id="work"
      aria-label="Projects"
      className="relative scroll-mt-16 border-t border-hairline py-10 md:py-12"
    >
      <ProjectCarousel projects={projects} />
    </section>
  );
}
