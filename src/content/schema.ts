import { z } from 'zod';

const safeExternalUrlSchema = z
  .string()
  .url()
  .refine((val) => val.startsWith('https://'), {
    message: 'External URLs must use https://',
  });

const safeHrefSchema = z
  .string()
  .min(1)
  .refine(
    (val) =>
      val.startsWith('https://') ||
      val.startsWith('mailto:') ||
      val.startsWith('tel:') ||
      val.startsWith('/assets/'),
    {
      message: 'Href must start with https://, mailto:, tel:, or /assets/',
    },
  );

const localAssetPathSchema = z
  .string()
  .min(1)
  .refine((val) => val.startsWith('/assets/'), {
    message: 'Local asset path must start with /assets/',
  });

export const linkKindSchema = z.enum([
  'github',
  'demo',
  'website',
  'playstore',
  'appstore',
  'download',
  'other',
]);

export const projectLinkSchema = z.object({
  kind: linkKindSchema,
  label: z.string().min(1).max(40).optional(),
  href: safeExternalUrlSchema,
});

export const projectSchema = z.object({
  id: z.string().regex(/^project-\d{3}$/, 'Project ID must match project-001 format'),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase kebab-case'),
  published: z.boolean(),
  order: z.number().int().min(1),
  title: z.string().min(2).max(80),
  category: z.string().min(2).max(48),
  projectType: z.string().min(2).max(60).optional(),
  year: z.number().int().min(2020).max(2035).optional(),
  role: z.string().min(2).max(60),
  summary: z.string().min(10).max(180),
  stack: z.array(z.string().min(1).max(36)).min(1),
  cover: localAssetPathSchema,
  gallery: z.array(localAssetPathSchema),
  links: z.array(projectLinkSchema),
  body: z.object({
    overview: z.string().min(10),
    problem: z.string().min(10).optional(),
    build: z.string().min(10).optional(),
    outcome: z.string().min(10).optional(),
    highlights: z.array(z.string().min(5)).optional(),
    challenges: z.array(z.string().min(5)).optional(),
  }),
});

export const experienceCategorySchema = z.enum(['work', 'organization', 'volunteer']);

export const experienceImageSchema = z.object({
  src: localAssetPathSchema,
  caption: z.string().min(2).max(90),
});

export const experienceSchema = z.object({
  id: z.string().min(2),
  category: experienceCategorySchema,
  published: z.boolean(),
  order: z.number().int().min(1),
  role: z.string().min(2).max(90),
  org: z.string().min(2).max(90),
  start: z.string().min(3).max(24),
  end: z.string().min(3).max(24),
  mode: z.enum(['on-site', 'remote', 'hybrid']),
  highlights: z.array(z.string().min(5)).min(1),
  images: z.array(experienceImageSchema),
});

export const educationSchema = z.object({
  id: z.string().min(2),
  school: z.string().min(2).max(100),
  program: z.string().min(2).max(120),
  location: z.string().min(2).max(60),
  start: z.number().int().min(2015).max(2035),
  end: z.union([z.number().int().min(2015).max(2040), z.literal('present')]),
  gpa: z.string().max(30).optional(),
  note: z.string().max(120).optional(),
});

export const credentialSchema = z.object({
  id: z.string().min(2),
  title: z.string().min(2).max(120),
  issuer: z.string().min(2).max(100),
  issued: z.string().min(3).max(40),
  note: z.string().max(160).optional(),
  file: localAssetPathSchema.optional(),
  url: safeExternalUrlSchema.optional(),
});

export const skillGroupSchema = z.object({
  id: z.string().min(2),
  title: z.string().min(2).max(60),
  items: z.array(z.string().min(1).max(44)).min(1),
});

export const socialSchema = z.object({
  id: z.string().min(2),
  kind: z.enum([
    'email',
    'github',
    'linkedin',
    'whatsapp',
    'instagram',
    'threads',
    'facebook',
    'line',
    'telegram',
    'discord',
    'tiktok',
  ]),
  label: z.string().min(2).max(40),
  handle: z.string().min(1).max(80),
  href: safeHrefSchema,
  showInHero: z.boolean(),
});

export const languageEntrySchema = z.object({
  name: z.string().min(2).max(40),
  level: z.string().min(2).max(80),
});

export const profileSchema = z.object({
  name: z.string().min(2).max(80),
  shortName: z.string().min(1).max(30),
  brand: z.string().min(2).max(40),
  role: z.string().min(2).max(60),
  roleCycle: z.array(z.string().min(2).max(60)).min(1),
  heroLine: z.string().min(10).max(180),
  metaDescription: z.string().min(20).max(170),
  bio: z.array(z.string().min(10)).min(1),
  expertise: z.array(z.string().min(2).max(48)).min(1),
  photo: localAssetPathSchema,
  cvFile: localAssetPathSchema,
  email: z.string().email(),
  location: z.string().min(2).max(80),
  languages: z.array(languageEntrySchema).min(1),
});

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80, 'Name is too long'),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  subject: z.string().trim().min(2, 'Please enter a subject').max(140, 'Subject is too long'),
  message: z
    .string()
    .trim()
    .min(3, 'Message must be at least 3 characters')
    .max(3000, 'Message is too long (max 3000 characters)'),
  website: z.string().max(0).optional(),
});

export type LinkKind = z.infer<typeof linkKindSchema>;
export type ProjectLink = z.infer<typeof projectLinkSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ExperienceCategory = z.infer<typeof experienceCategorySchema>;
export type ExperienceImage = z.infer<typeof experienceImageSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Credential = z.infer<typeof credentialSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Social = z.infer<typeof socialSchema>;
export type LanguageEntry = z.infer<typeof languageEntrySchema>;
export type Profile = z.infer<typeof profileSchema>;
export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;
