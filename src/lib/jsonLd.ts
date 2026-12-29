import { education, profile, skills, socials } from '@/content';

const SITE_URL = 'https://www.federicojw.my.id';
const SAFE_SAME_AS_KINDS = new Set(['github', 'linkedin', 'instagram', 'threads', 'facebook']);

/**
 * Builds schema.org JSON-LD (@graph: Person + WebSite + ProfilePage) for Google Rich Discovery.
 * - Intentionally excludes phone numbers and private messaging links from structured data.
 * - Escapes `<`, `>`, `&`, and line/paragraph separators so serialization is XSS-safe.
 */
export function buildSiteJsonLd() {
  const sameAs = socials
    .filter((item) => SAFE_SAME_AS_KINDS.has(item.kind) && item.href.startsWith('https://'))
    .map((item) => item.href);

  const knowsAbout = Array.from(
    new Set([
      ...profile.expertise,
      ...skills.flatMap((group) => group.items).slice(0, 18),
    ]),
  );

  const primaryEdu = education[0];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: profile.name,
        alternateName: [
          profile.shortName,
          'federicojw',
          'ficojw',
          'Federico JW',
          'Fico JW',
          'Fico BINUS',
        ],
        url: SITE_URL,
        image: `${SITE_URL}${profile.photo}`,
        jobTitle: profile.role,
        description: profile.metaDescription,
        ...(primaryEdu
          ? {
              alumniOf: {
                '@type': 'CollegeOrUniversity',
                name: primaryEdu.school,
              },
            }
          : {}),
        knowsAbout,
        knowsLanguage: profile.languages.map((lang) => lang.name),
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${profile.name} Portfolio`,
        alternateName: [profile.brand, 'federicojw portfolio', 'Fico Portfolio'],
        description: profile.metaDescription,
        inLanguage: 'en',
        author: {
          '@id': `${SITE_URL}/#person`,
        },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${profile.name} | ${profile.role}`,
        description: profile.metaDescription,
        inLanguage: 'en',
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        mainEntity: {
          '@id': `${SITE_URL}/#person`,
        },
      },
    ],
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}
