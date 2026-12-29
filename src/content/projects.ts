import type { Project } from './schema';

/**
 * Project catalog (free of dashes/hyphens in all public copy; no timeline dates shown).
 */
export const projectsData: Project[] = [
  {
    id: 'project-001',
    slug: 'percava-website',
    published: true,
    order: 1,
    title: 'Percava Educational Website',
    category: 'Web Development',
    projectType: 'Educational & Brand Website',
    role: 'Creator & Frontend Developer',
    summary:
      'Educational website linked via QR codes for a textile upcycling initiative turning fabric offcuts into functional daily goods.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Intersection Observer API', 'Vercel'],
    cover: '/assets/projects/project-001-cover.webp',
    gallery: ['/assets/projects/project-001-cover.webp'],
    links: [
      { kind: 'demo', label: 'Visit live site', href: 'https://percava.vercel.app/' },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/federicojw/percava-website' },
    ],
    body: {
      overview:
        'Percava is a responsive educational web platform built for a sustainable upcycling initiative that transforms patchwork fabric waste (kain perca) into practical daily accessories such as lanyards and cardholders. Physical products carry printed QR codes linking directly to this hub.',
      problem:
        'Buyers scanning QR tags on physical upcycled products needed a fast mobile destination explaining textile waste reduction, product storytelling, and sustainability commitments without heavy framework bundles.',
      build:
        'Built from scratch with zero external runtime dependencies across five structured pages (Home, Product Showcase, Brand Story, Team Profile, and Connect). Uses custom CSS design tokens in an organic dark green and cream palette paired with vanilla JavaScript for Intersection Observer scroll reveals, animated impact counters, and interactive FAQ accordions.',
      highlights: [
        'Five dedicated responsive pages: Home, Product Showcase, Brand Story, Profile, and Connect.',
        'QR code landing experience connecting physical products to digital storytelling for fast mobile scans.',
        'Animated textile waste impact counters powered by the Intersection Observer API.',
        'Interactive SCAMPER product innovation breakdown and expandable FAQ accordion knowledge base.',
        'Structured Sustainable Development Goals showcase covering SDG 4, SDG 12, and SDG 13.',
      ],
      challenges: [
        'Bridging physical lanyard QR scans to instant mobile rendering across varied screen sizes and cellular connections.',
        'Maintaining crisp responsive navigation and accessible dark green contrast without relying on external CSS or JS frameworks.',
      ],
      outcome:
        'Deployed live on Vercel with zero dependency overhead, serving as the primary digital companion and educational storytelling hub for physical Percava products.',
    },
  },
  {
    id: 'project-002',
    slug: 'personal-portfolio',
    published: true,
    order: 2,
    title: 'Personal Portfolio Website',
    category: 'Web Development',
    projectType: 'Interactive Personal Brand & Engineering Showcase',
    role: 'Creator & Fullstack Developer',
    summary:
      'My personal portfolio site with 9 curated color palettes, 9 interactive WebGL2 and Canvas backgrounds, smooth 60fps motion, and a verified Resend contact API.',
    stack: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'GSAP',
      'Lenis',
      'WebGL2',
      'Resend',
      'Vercel',
    ],
    cover: '/assets/projects/project-002-cover.webp',
    gallery: [
      '/assets/projects/project-002-cover.webp',
      '/assets/projects/project-002-light.webp',
      '/assets/projects/project-002-contact.webp',
    ],
    links: [
      { kind: 'demo', label: 'Visit live site', href: 'https://www.federicojw.my.id/' },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/federicojw/federicojw-portfolio' },
    ],
    body: {
      overview:
        'My personal engineering portfolio live at www.federicojw.my.id. Rebuilt from an initial vanilla HTML, CSS, and JavaScript v1 site into a Next.js 16 App Router and strict TypeScript application featuring a 9 palette and 9 interactive canvas theme engine, coordinated GSAP and Lenis motion, and a verified Resend serverless contact API.',
      problem:
        'Plain static resume pages rarely demonstrate practical frontend engineering, while heavy animation templates often stutter on laptops and phones. The goal was to craft a memorable editorial experience with dynamic color palettes and interactive GPU canvases that stays locked at 60fps across desktop and mobile without sacrificing accessibility.',
      build:
        'Structured around TypeScript content modules validated with Zod and modular React 19 UI components. A single unified gsap.ticker drives Lenis smooth scrolling, GSAP ScrollTrigger choreography, and a switchable 9 canvas engine combining custom raw WebGL2 GLSL shaders (Silk Waves, Mesh Halo, Topo Contours, Ripple Grid, Plasma Ribbon, Liquid Orbs, and Binary Matrix with 4 way data bus traces and Manhattan bit flip waves) plus 60fps 2D Canvas simulations (playable Conway Game of Life and Gravity Swarm). Pre hydration initialization and sealed diagonal katana curtains shuffle both color palette and canvas on every visit, refresh, and route change with zero flicker, while the sticky curtain Contact section runs a dedicated Constellation WebGL2 canvas backed by a Resend API route with IP rate limiting.',
      highlights: [
        'Dynamic 9 palette Dark and Light theme system (Crimson Obsidian, Zir Electric Blue, Velvet Scarlet, Berry Rose, Ocean Frost, Monochrome Stealth, Caesar Burgundy, Elan Crimson, and Nordic Slate) unified through semantic CSS tokens.',
        '9 interactive GPU and Canvas backgrounds synced to every palette and mode, including raymarched Silk Waves, Mesh Halo, Topo Contours, Ripple Grid, Plasma Ribbon, cursor merging Liquid Orbs, Binary Matrix with data bus and bit flip waves, playable Game of Life, and Gravity Swarm.',
        'Seamless shuffle on visit, refresh, and route navigation executed before first paint and behind sealed diagonal katana curtains, paired with a unified Theme dropdown containing Colors and Canvas tabs.',
        'Diagonal katana slash transitions across the screen with synchronized audio for boot preloader, project routes, palette switches, and Dark or Light toggles, plus a vivid silent hero role switcher burst.',
        'Looping horizontal Projects showcase with statically generated case study pages and seamless anchor scroll restoration back to #work.',
        'Serverless /api/contact endpoint powered by Resend with verified custom domain delivery (federicojw.my.id), Zod validation, honeypot trap, IP rate limiting, and idempotency retries.',
      ],
      challenges: [
        'Eliminating scroll stutter by removing per frame :root CSS writes, caching Navbar section offsets, pausing offscreen WebGL2 and Canvas loops via IntersectionObserver, and isolating hero parallax from ScrollTrigger transforms.',
        'Keeping all 9 color palettes and 9 interactive canvases visually legible and harmonious across both Dark and Light modes with zero flicker during pre paint initialization and route transitions.',
        'Catching regressions before deployment with strict TypeScript checks, Vitest schema tests, and Playwright E2E suites across desktop (1440px) and mobile (360px).',
      ],
      outcome:
        'Live on Vercel at www.federicojw.my.id with zero monthly hosting cost, verified custom domain email delivery via Resend, rich Google JSON LD discovery metadata, and tested desktop and mobile layouts.',
    },
  },
  {
    id: 'project-003',
    slug: 'attendance-tracking-system',
    published: true,
    order: 3,
    title: 'Attendance Tracking System',
    category: 'Automation',
    projectType: 'Internal Operations Workflow',
    role: 'System Builder',
    summary:
      'Automated attendance workflow connecting Google Forms submissions to Google Sheets rosters with instant status coloring for present, absent, excused, and sick leave.',
    stack: ['Google Forms', 'Google Sheets', 'Spreadsheet Automation'],
    cover: '/assets/projects/project-003-cover.webp',
    gallery: ['/assets/projects/project-003-cover.webp'],
    links: [],
    body: {
      overview:
        'An automated attendance tracking pipeline built for organizational operations, connecting Google Forms attendance submissions directly into structured Google Sheets rosters with instant status classification.',
      problem:
        'Manual attendance recaps across recurring meetings and training sessions were repetitive and prone to mistakes, requiring coordinators to sort responses and highlight absences by hand.',
      build:
        'Designed a structured Google Forms intake schema paired with automated spreadsheet formulas and conditional formatting rules that classify every entry with distinct status colors (Present, Absent, Excused, and Sick Leave) in real time.',
      highlights: [
        'Zero manual sorting from raw Google Forms submissions into structured member attendance rows.',
        'Instant roster matrix with distinct status colors for Present, Absent, Excused, and Sick Leave.',
        'Consistent summary counts per member and session for fast administrative reporting.',
      ],
      outcome:
        'Eliminated repetitive manual attendance recaps and gave team coordinators an instant visual overview after every session.',
    },
  },
  {
    id: 'project-004',
    slug: 'project-004-template',
    published: false,
    order: 4,
    title: 'Project 004 Title',
    category: 'Web Application',
    projectType: 'Fullstack Web Application',
    role: 'Software Engineer',
    summary: 'Short summary (max 180 characters) explaining what this project solves.',
    stack: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS'],
    cover: '/assets/projects/project-004-cover.webp',
    gallery: ['/assets/projects/project-004-cover.webp'],
    links: [
      { kind: 'demo', label: 'Live Demo', href: 'https://example.com' },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/federicojw' },
    ],
    body: {
      overview: 'Describe the project goal, audience, and core idea here.',
    },
  },
  {
    id: 'project-005',
    slug: 'project-005-template',
    published: false,
    order: 5,
    title: 'Project 005 Title',
    category: 'Mobile App',
    projectType: 'Mobile App (Android & iOS)',
    role: 'Software Engineer',
    summary:
      'Short summary for your fifth project. Supports Play Store, App Store, website, or GitHub links.',
    stack: ['Flutter', 'TypeScript', 'Go'],
    cover: '/assets/projects/project-005-cover.webp',
    gallery: ['/assets/projects/project-005-cover.webp'],
    links: [
      { kind: 'playstore', label: 'Google Play', href: 'https://play.google.com/store' },
      { kind: 'website', label: 'Product Website', href: 'https://example.com' },
    ],
    body: {
      overview: 'Describe your app, its main workflow, and platform support here.',
    },
  },
];
