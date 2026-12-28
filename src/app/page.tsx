import { AboutSection } from '@/components/sections/AboutSection';
import { ContactFooter } from '@/components/sections/ContactFooter';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { LearningSection } from '@/components/sections/LearningSection';
import { Navbar } from '@/components/sections/Navbar';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { WorkSection } from '@/components/sections/WorkSection';
import { SilkBackground } from '@/components/system/SilkBackground';
import {
  credentials,
  education,
  experienceCategories,
  experiences,
  heroSocials,
  profile,
  projects,
  skills,
  socials,
} from '@/content';

/**
 * EternaCloud-style Curtain Reveal Page Composition:
 * - Fixed Navbar floats cleanly above both <main> and the revealed ContactFooter
 * - <main> holds the sticky WebGL2 SilkBackground inside a rounded-bottom solid sheet (z-20)
 * - Scrolling past Education smoothly lifts <main> upward, uncovering ContactFooter (sticky bottom-0 z-10)
 */
export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="relative z-20 overflow-clip rounded-b-[32px] border-b border-hairline-strong bg-bg shadow-[0_36px_110px_rgba(0,0,0,0.72)] md:rounded-b-[44px]">
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] w-full overflow-hidden rounded-b-[32px] md:rounded-b-[44px]"
        >
          <SilkBackground className="absolute inset-0" />
        </div>

        <div className="relative z-10">
          <HeroSection profile={profile} heroSocials={heroSocials} />
          <WorkSection projects={projects} />
          <AboutSection profile={profile} primaryEducation={education[0]} />
          <ExperienceSection experiences={experiences} categories={experienceCategories} />
          <SkillsSection skills={skills} />
          <LearningSection education={education} credentials={credentials} />
        </div>
      </main>
      <ContactFooter profile={profile} socials={socials} />
    </>
  );
}
