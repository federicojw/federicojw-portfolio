import type { Profile } from './schema';

/**
 * Profile & main copy (free of em/en-dashes; standard English hyphens allowed).
 */
export const profileData: Profile = {
  name: 'Federico Justian Wijono',
  shortName: 'Fico',
  brand: 'federicojw.my.id',
  role: 'Software & Fullstack Engineer',
  roleCycle: [
    'Software & Fullstack Engineer',
    'Fullstack Web Developer',
    'Mobile App Developer',
  ],
  heroLine:
    'Building scalable web, backend, and mobile applications with clean architecture and responsive interfaces.',
  metaDescription:
    'Portfolio of Federico Justian Wijono (Fico), Software & Fullstack Engineer building scalable web, backend, and mobile applications.',
  bio: [
    "I'm Federico Justian Wijono, or Fico. I'm pursuing a Master of Computer Science (Master Track) at BINUS University, focusing on Software Engineering, Fullstack Web, and Mobile Development.",
    'I build responsive web interfaces with modern JavaScript frameworks alongside scalable backend services and relational databases. I also explore cross-platform mobile apps with Flutter and AI-powered tools, grounded in solid fundamentals in algorithms, data structures, and software engineering.',
    'Beyond code, practical leadership and live production experience shaped how I work under pressure. From coordinating student divisions in OSIS and serving in the BINUS University Volleyball Club across training, event hosting, and VBIC finance to running live multimedia and stage lighting for major events, I value clear communication and reliable execution.',
  ],
  expertise: ['Software Engineering', 'Fullstack Web Development', 'Mobile Development'],
  photo: '/assets/profile/federicojw_profilepicture.webp',
  cvFile: '/assets/docs/Federico_Justian_Wijono_CV.pdf',
  email: 'federicojwwork@gmail.com',
  location: 'Jakarta & Bali, Indonesia',
  languages: [
    { name: 'Indonesian', level: 'Native' },
    { name: 'English', level: 'Professional Working Proficiency' },
  ],
};
