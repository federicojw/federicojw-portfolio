import type { Credential } from './schema';

export const credentialsData: Credential[] = [
  {
    id: 'cred-nvidia-dl',
    title: 'Fundamentals of Deep Learning',
    issuer: 'NVIDIA',
    issued: 'OCT 2025',
    note: 'Certificate of Competency · Issued October 19, 2025',
    file: '/assets/docs/credential-nvidia-deep-learning.pdf',
  },
  {
    id: 'cred-osa-k',
    title: 'Olimpiade Sains Akbar (OSAK) Mathematics',
    issuer: 'Pelatihan OSN',
    issued: 'APR 2023',
    note: 'City / Regency Level Participant',
    file: '/assets/docs/credential-osa-k-2023.pdf',
  },
  {
    id: 'cred-kumon',
    title: 'Kumon Mathematics Completer',
    issuer: 'Kumon',
    issued: 'JUL 2021',
    note: 'Sunset Road Learning Centre · Successfully completed final level',
    file: '/assets/docs/credential-kumon-math.pdf',
  },
];
