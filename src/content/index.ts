import { z } from 'zod';
import { credentialsData } from './credentials';
import { educationData } from './education';
import { experienceData } from './experience';
import { profileData } from './profile';
import { projectsData } from './projects';
import {
  credentialSchema,
  educationSchema,
  experienceSchema,
  profileSchema,
  projectSchema,
  skillGroupSchema,
  socialSchema,
  type Credential,
  type Education,
  type Experience,
  type ExperienceCategory,
  type Profile,
  type Project,
  type SkillGroup,
  type Social,
} from './schema';
import { skillsData } from './skills';
import { socialsData } from './socials';

export const profile: Profile = profileSchema.parse(profileData);
export const socials: Social[] = z.array(socialSchema).parse(socialsData);
export const heroSocials: Social[] = socials.filter((item) => item.showInHero);

const validatedProjects = z.array(projectSchema).parse(projectsData);
export const projects: Project[] = validatedProjects
  .filter((item) => item.published)
  .sort((a, b) => a.order - b.order);

const validatedExperiences = z.array(experienceSchema).parse(experienceData);
export const experiences: Experience[] = validatedExperiences
  .filter((item) => item.published)
  .sort((a, b) => a.order - b.order);

// Always expose all 3 categories (Work shows a clean placeholder card until real industry roles are added)
export const experienceCategories: ExperienceCategory[] = ['work', 'organization', 'volunteer'];

export const skills: SkillGroup[] = z.array(skillGroupSchema).parse(skillsData);
export const education: Education[] = z.array(educationSchema).parse(educationData);
export const credentials: Credential[] = z.array(credentialSchema).parse(credentialsData);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export * from './schema';
