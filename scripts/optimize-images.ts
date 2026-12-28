import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_ASSETS = path.join(ROOT, 'public', 'assets');
const V1_ASSETS = path.resolve(ROOT, '..', 'federicojw-portfolio', 'assets');

interface ImageJob {
  src: string;
  dest: string;
  maxWidth: number;
}

interface CopyJob {
  src: string;
  dest: string;
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function optimizeImage(job: ImageJob): Promise<void> {
  if (!(await exists(job.src))) {
    console.log(`[skip] missing source: ${job.src}`);
    return;
  }

  await fs.mkdir(path.dirname(job.dest), { recursive: true });
  const before = (await fs.stat(job.src)).size;

  await sharp(job.src)
    .rotate()
    .resize({ width: job.maxWidth, withoutEnlargement: true })
    .webp({ quality: 84, effort: 5 })
    .toFile(job.dest);

  const after = (await fs.stat(job.dest)).size;
  const savedPct = Math.round((1 - after / before) * 100);
  console.log(
    `[webp] ${path.relative(ROOT, job.dest)} — ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB (-${savedPct}%)`,
  );
}

async function copyDoc(job: CopyJob): Promise<void> {
  if (!(await exists(job.src))) {
    console.log(`[skip] missing doc: ${job.src}`);
    return;
  }
  await fs.mkdir(path.dirname(job.dest), { recursive: true });
  await fs.copyFile(job.src, job.dest);
  console.log(`[copy] ${path.relative(ROOT, job.dest)}`);
}

async function main(): Promise<void> {
  const v1ImageJobs: ImageJob[] = [
    {
      src: path.join(V1_ASSETS, 'fico-profile.png'),
      dest: path.join(PUBLIC_ASSETS, 'profile', 'federicojw_profilepicture.webp'),
      maxWidth: 1600,
    },
    {
      src: path.join(V1_ASSETS, 'Organization', 'org-1.png'),
      dest: path.join(PUBLIC_ASSETS, 'experience', 'experience-org-01.webp'),
      maxWidth: 1800,
    },
    {
      src: path.join(V1_ASSETS, 'Organization', 'org-2.png'),
      dest: path.join(PUBLIC_ASSETS, 'experience', 'experience-org-02.webp'),
      maxWidth: 1800,
    },
    {
      src: path.join(V1_ASSETS, 'Volunteer', 'volun-1.png'),
      dest: path.join(PUBLIC_ASSETS, 'experience', 'experience-volunteer-01.webp'),
      maxWidth: 1800,
    },
  ];

  const v1DocJobs: CopyJob[] = [
    {
      src: path.join(V1_ASSETS, 'Federico_Justian_Wijono_CV.pdf'),
      dest: path.join(PUBLIC_ASSETS, 'docs', 'Federico_Justian_Wijono_CV.pdf'),
    },
    {
      src: path.join(V1_ASSETS, 'Credentials', 'E-Sertif_Nvidia-Fundamental_DL.pdf'),
      dest: path.join(PUBLIC_ASSETS, 'docs', 'credential-nvidia-deep-learning.pdf'),
    },
    {
      src: path.join(
        V1_ASSETS,
        'Credentials',
        'SERTIFIKAT Olimpiade Sains Akbar tingkat Kota_Kabupaten (OSA-K) tahun 2023 - Matematika SMA TO-MAT19310008.pdf',
      ),
      dest: path.join(PUBLIC_ASSETS, 'docs', 'credential-osa-k-2023.pdf'),
    },
    {
      src: path.join(V1_ASSETS, 'Credentials', 'certificate-of-completion_kumon.pdf'),
      dest: path.join(PUBLIC_ASSETS, 'docs', 'credential-kumon-math.pdf'),
    },
  ];

  await fs.mkdir(path.join(PUBLIC_ASSETS, 'projects'), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_ASSETS, 'audio'), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_ASSETS, 'og'), { recursive: true });

  for (const job of v1ImageJobs) {
    await optimizeImage(job);
  }
  for (const job of v1DocJobs) {
    await copyDoc(job);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
