import type { SkillGroup } from './schema';

export const skillsData: SkillGroup[] = [
  {
    id: 'skills-frontend-mobile',
    title: 'Frontend & Mobile',
    items: [
      'TypeScript',
      'JavaScript',
      'React',
      'Next.js',
      'Vue.js',
      'Tailwind CSS',
      'Flutter',
      'HTML5',
      'CSS3',
      'GSAP',
    ],
  },
  {
    id: 'skills-backend',
    title: 'Backend & Database',
    items: [
      'Go',
      'FastAPI',
      'Node.js',
      'Python',
      'Java',
      'C / C++',
      'SQL',
      'MySQL',
      'SQL Server',
      'Supabase',
    ],
  },
  {
    id: 'skills-tools',
    title: 'Tools & Workflow',
    items: ['Git', 'GitHub', 'VS Code', 'Figma', 'Vercel', 'OBS Studio'],
  },
  {
    id: 'skills-concepts',
    title: 'Core CS & Engineering',
    items: [
      'Data Structures',
      'Algorithms',
      'Object Oriented Programming',
      'Database Design',
      'REST APIs',
      'Software Engineering',
    ],
  },
];
