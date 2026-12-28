import type { Project } from './schema';

/**
 * Project catalog (all public copy free of dashes/hyphens; no timeline dates shown).
 */
export const projectsData: Project[] = [
  {
    id: 'project-001',
    slug: 'percava-website',
    published: true,
    order: 1,
    title: 'Percava Educational Website',
    category: 'Web Development',
    projectType: 'Multi Page Educational & Brand Web',
    role: 'Creator & Frontend Developer',
    summary:
      'QR linked multi page educational hub for a textile upcycling initiative turning fabric offcuts into functional daily goods.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Intersection Observer API', 'Vercel'],
    cover: '/assets/projects/project-001-cover.webp',
    gallery: ['/assets/projects/project-001-cover.webp'],
    links: [
      { kind: 'demo', label: 'Visit live site', href: 'https://percava.vercel.app/' },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/FicoJW/percava-website' },
    ],
    body: {
      overview:
        'Percava is a responsive multi page web platform built for a sustainable upcycling initiative that transforms patchwork fabric waste (kain perca) into practical daily accessories such as lanyards and cardholders. Physical products carry printed QR codes linking directly to this educational hub.',
      problem:
        'Buyers scanning QR tags on physical upcycled products needed a fast, mobile first destination explaining textile waste reduction, product storytelling, and sustainability commitments without slow framework bundles.',
      build:
        'Engineered from scratch with zero external runtime dependencies across five structured pages (Home, Product Showcase, Brand Story, Team Profile, and Connect). Built custom CSS design tokens in an organic dark green and cream palette paired with vanilla JavaScript for Intersection Observer scroll reveals, animated impact counters, and interactive FAQ accordions.',
      highlights: [
        'Five dedicated responsive pages: Home, Product Showcase, Brand Story, Profile, and Connect.',
        'QR code physical to digital landing experience optimized for fast mobile scans.',
        'Animated textile waste impact counters powered by Intersection Observer API.',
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
    slug: 'personal-portfolio-v1',
    published: true,
    order: 2,
    title: 'Personal Portfolio Website',
    category: 'Web Development',
    projectType: 'Interactive Personal Brand & Engineering Showcase',
    role: 'Creator & Fullstack Developer',
    summary:
      'My personal portfolio site showcasing featured projects, technical skills, experience, and credentials with interactive visuals and a working contact form.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Lenis', 'WebGL2', 'Resend', 'Vercel'],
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
        'A production grade personal engineering portfolio live at federicojw.my.id, built to reflect modern frontend craft, clean architecture, and interactive motion discipline. Evolved from a pure vanilla HTML, CSS, and JavaScript v1 foundation into a Next.js 16 App Router and TypeScript strict web application paired with custom GLSL shaders and automated serverless mail delivery.',
      problem:
        'Static resume sites rarely prove real world engineering rigor, performance budgeting, or interaction polish, while template heavy animation portfolios often drop frames on laptops and phones. The objective was to deliver an unmistakable obsidian, off white, and deep crimson editorial identity locked smoothly at 60fps on both desktop and mobile viewports.',
      build:
        'Engineered around strict separation between Zod validated TypeScript content modules and modular React 19 UI components. A single unified gsap.ticker synchronizes Lenis smooth scrolling, GSAP ScrollTrigger choreography, and a custom raw WebGL2 SilkWaves fragment shader scaled at 0.72x with automatic IntersectionObserver offscreen pausing. Diagonal corner to corner SVG katana transitions bridge initial boot, route navigation, and zero flash Dark and Light theme switching, while the sticky curtain Contact section runs a dedicated Constellation WebGL2 canvas backed by a rate limited Resend API endpoint.',
      highlights: [
        'Editorial #0B0B0B obsidian, #F5F2ED off white, and #8B0D1A deep crimson token system with persistent zero flash Dark and Light modes.',
        'Custom raw WebGL2 SilkWaves and interactive Constellation shaders synced to one 60fps ticker and paused automatically when offscreen.',
        'Corner to corner diagonal katana slash transitions with synchronized audio across boot preloader, project routes, and theme switches.',
        'Looping horizontal Projects showcase with dynamic statically generated case study pages and seamless anchor scroll restoration.',
        'Serverless /api/contact endpoint powered by Resend with custom domain verification (federicojw.my.id), Zod validation, honeypot trap, rate limiting, and idempotency retries.',
        'Full responsive ergonomics including a staggered mobile dropdown menu, cursor origin splash buttons, and reduced motion accessibility support.',
      ],
      challenges: [
        'Eliminating scroll micro stutter by removing per frame :root CSS writes, caching Navbar section offsets, replacing heavy clip path masks with native overflow clip, and isolating hero parallax from ScrollTrigger transforms.',
        'Keeping EternaCloud curtain reveal smooth on desktop while switching cleanly to natural vertical flow on tall mobile viewports so Contact content never clips.',
        'Guaranteeing zero regressions across releases through strict TypeScript checks, Vitest schema tests, and Playwright cross viewport E2E suites.',
      ],
      outcome:
        'Deployed on Vercel under federicojw.my.id at zero monthly hosting cost with verified Resend custom domain delivery, clean static analysis, and verified 1440px desktop and 360px mobile layouts.',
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
      'Automated attendance workflow connecting Google Forms submissions to color coded Google Sheets rosters for present, absent, excused, and sick leave.',
    stack: ['Google Forms', 'Google Sheets', 'Spreadsheet Automation'],
    cover: '/assets/projects/project-003-cover.webp',
    gallery: ['/assets/projects/project-003-cover.webp'],
    links: [],
    body: {
      overview:
        'An automated attendance tracking pipeline built for organizational operations, connecting Google Forms check in submissions directly into structured Google Sheets rosters with instant status classification.',
      problem:
        'Manual attendance recap across recurring meetings and training sessions was repetitive and error prone, requiring coordinators to sort responses and highlight absences by hand.',
      build:
        'Designed a structured Google Forms intake schema paired with automated spreadsheet formulas and conditional formatting rules that classify every entry into color coded statuses (Present, Absent, Excused, and Sick Leave) in real time.',
      highlights: [
        'Zero manual sorting from raw Google Forms submissions into structured member attendance rows.',
        'Instant color coded roster matrix distinguishing Present, Absent, Excused, and Sick Leave.',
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
    projectType: 'Cross Platform Mobile App',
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
