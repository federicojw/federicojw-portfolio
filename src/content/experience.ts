import type { Experience } from './schema';

/**
 * Daftar pengalaman (bebas em/en-dash di semua teks publik; hyphen baku diperbolehkan).
 * - Kategori Work tetap tampil dengan kartu placeholder hingga ada item `published: true`.
 * - Tambah multi foto lewat array `images: [{ src, caption }]`.
 */
export const experienceData: Experience[] = [
  {
    id: 'exp-work-template',
    category: 'work',
    published: false,
    order: 1,
    role: 'Software Engineer Intern',
    org: 'Company Name',
    start: 'Month YYYY',
    end: 'Present',
    mode: 'on-site',
    highlights: ['Replace this bullet with your real contribution and measurable outcome.'],
    images: [],
  },
  {
    id: 'exp-binus-volleyball',
    category: 'organization',
    published: true,
    order: 1,
    role: 'Training Division Member & VBIC Treasurer',
    org: 'BINUS University Volleyball Club',
    start: 'Jan 2026',
    end: 'Dec 2026',
    mode: 'on-site',
    highlights: [
      'Coordinating weekly training sessions, member attendance, and routine club operations.',
      'Served as Master of Ceremonies (MC) for the 37th Anniversary celebration of BINUS University Volleyball Club.',
      'Served as Treasurer for VBIC (Volley BINUS Invitational Cup 2026), tracking fundraising sales and managing overall event income and expenditure.',
    ],
    images: [],
  },
  {
    id: 'exp-osis-coordinator',
    category: 'organization',
    published: true,
    order: 2,
    role: 'OSIS Division IX (ICT & Media) Coordinator',
    org: 'SMA Jembatan Budaya',
    start: 'Jan 2024',
    end: 'Dec 2024',
    mode: 'on-site',
    highlights: [
      'Coordinated Division IX (ICT & Media) programs and supported major school events including the school’s first graduation livestream, JB Idol, and charity activities.',
      'Led a core division team of 4 members and coordinated joint event crews of 7 to 9 people.',
    ],
    images: [
      {
        src: '/assets/experience/experience-osis-coordinator-01.webp',
        caption: 'OSIS & MPK Annual Work Meeting 2024',
      },
    ],
  },
  {
    id: 'exp-osis-member',
    category: 'organization',
    published: true,
    order: 3,
    role: 'OSIS Division IX (ICT & Media) Member',
    org: 'SMA Jembatan Budaya',
    start: 'Jan 2023',
    end: 'Dec 2023',
    mode: 'on-site',
    highlights: [
      'Supported JunESPORT 2023, the school’s first esports tournament, including OBS livestream production to YouTube and event preparation.',
    ],
    images: [
      {
        src: '/assets/experience/experience-osis-member-01.webp',
        caption: 'OSIS Division IX Team · SMA Jembatan Budaya',
      },
    ],
  },
  {
    id: 'exp-rock-kuta',
    category: 'volunteer',
    published: true,
    order: 1,
    role: 'Multimedia & Lighting Team Member',
    org: 'Rock Kuta Indonesian Bethel Church',
    start: 'Dec 2023',
    end: 'Jan 2025',
    mode: 'on-site',
    highlights: [
      'Operated multimedia, sound, and stage lighting for weekly services and major productions including Christmas and Easter.',
      'Completed formal stage lighting training and handled live technical troubleshooting for computers, software, and production gear.',
    ],
    images: [
      {
        src: '/assets/experience/experience-volunteer-lighting-01.webp',
        caption: 'Live Stage Lighting & Production Console',
      },
    ],
  },
];
