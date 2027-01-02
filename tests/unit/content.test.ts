import { describe, expect, it } from 'vitest';
import {
  contactSubmissionSchema,
  credentials,
  education,
  experienceCategories,
  experiences,
  heroSocials,
  profile,
  projects,
  projectLinkSchema,
  projectSchema,
  skills,
  socials,
} from '@/content';
import { buildSiteJsonLd, serializeJsonLd } from '@/lib/jsonLd';

const DASH_PATTERN = /[-–—]/;

describe('content layer validation, security & zero-dash rules', () => {
  it('filters out unpublished projects, exposes all experience categories, and uses clean project slugs', () => {
    expect(projects.length).toBeGreaterThanOrEqual(4);
    expect(projects.every((p) => p.published)).toBe(true);
    expect(projects.some((p) => p.id === 'project-005')).toBe(false);
    expect(projects.some((p) => p.slug === 'personal-portfolio')).toBe(true);
    expect(projects.some((p) => p.slug === 'mulia-anugerah-bike-website')).toBe(true);
    expect(projects.some((p) => p.slug === 'personal-portfolio-v1')).toBe(false);

    expect(experiences.every((e) => e.published)).toBe(true);
    expect(experienceCategories).toEqual(['work', 'organization', 'volunteer']);
  });

  it('keeps hero copy clean and verifies updated GPA, languages & skills', () => {
    const heroText = `${profile.role} ${profile.heroLine}`;
    expect(heroText).not.toMatch(/binus|gpa|master track|jakarta/i);
    expect(profile.role).toBe('Software & Fullstack Engineer');
    expect(heroSocials.map((s) => s.kind).sort()).toEqual(['github', 'linkedin']);
    expect(profile.languages).toEqual([
      { name: 'Indonesian', level: 'Native' },
      { name: 'English', level: 'Professional Working Proficiency' },
    ]);
    expect(education[0]?.gpa).toBe('3.32 / 4.00');
    expect(education[0]?.end).toBe('present');
    expect(skills[0]?.title).toBe('Frontend & Mobile');
    expect(skills[0]?.items).toContain('Flutter');
    expect(skills[1]?.items).toContain('Go');
    expect(skills[1]?.items).toContain('FastAPI');
  });

  it('enforces ZERO dashes/hyphens (-, –, —) across all visible public copy', () => {
    const visibleStrings: string[] = [
      profile.name,
      profile.role,
      ...profile.roleCycle,
      profile.heroLine,
      profile.metaDescription,
      profile.location,
      ...profile.expertise,
      ...profile.bio,
      ...profile.languages.flatMap((l) => [l.name, l.level]),
      ...socials.flatMap((s) => [s.label, s.handle]),
      ...projects.flatMap((p) => [
        p.title,
        p.category,
        p.projectType ?? '',
        p.role,
        p.summary,
        ...p.stack,
        p.body.overview,
        p.body.problem ?? '',
        p.body.build ?? '',
        p.body.outcome ?? '',
        ...(p.body.highlights ?? []),
        ...(p.body.challenges ?? []),
      ]),
      ...experiences.flatMap((e) => [
        e.role,
        e.org,
        e.start,
        e.end,
        ...e.highlights,
        ...e.images.map((i) => i.caption),
      ]),
      ...skills.flatMap((g) => [g.title, ...g.items]),
      ...education.flatMap((ed) => [ed.school, ed.program, ed.location, ed.gpa ?? '', ed.note ?? '']),
      ...credentials.flatMap((c) => [c.title, c.issuer, c.issued, c.note ?? '']),
    ];

    const offenders = visibleStrings.filter((text) => DASH_PATTERN.test(text));
    expect(offenders).toEqual([]);
  });

  it('rejects unsafe javascript: URLs, oversized summaries, and invalid contact payloads', () => {
    expect(
      projectLinkSchema.safeParse({ kind: 'demo', href: 'javascript:alert(1)' }).success,
    ).toBe(false);

    expect(
      projectSchema.safeParse({ ...projects[0], summary: 'x'.repeat(181) }).success,
    ).toBe(false);

    expect(
      contactSubmissionSchema.safeParse({
        name: 'A',
        email: 'bad',
        subject: 'Hi',
        message: 'hi',
      }).success,
    ).toBe(false);

    expect(
      contactSubmissionSchema.safeParse({
        name: 'Recruiter',
        email: 'recruiter@company.com',
        subject: 'Engineering Role',
        message: 'Hello Fico, we would love to discuss an engineering opportunity.',
      }).success,
    ).toBe(true);
  });

  it('produces valid, XSS-safe JSON-LD Person & WebSite structured data without phone leakage', () => {
    const graph = buildSiteJsonLd();
    const serialized = serializeJsonLd(graph);

    expect(serialized).not.toContain('<');
    expect(serialized).not.toContain('wa.me');
    expect(serialized).not.toContain('6281239676778');

    const parsed = JSON.parse(serialized) as {
      '@graph': Array<{ '@type': string; name?: string; alternateName?: string[]; sameAs?: string[] }>;
    };
    const person = parsed['@graph'].find((node) => node['@type'] === 'Person');
    expect(person?.name).toBe('Federico Justian Wijono');
    expect(person?.alternateName).toContain('federicojw');
    expect(person?.alternateName).toContain('Fico BINUS');
    expect(person?.sameAs).toContain('https://github.com/federicojw');
  });
});
