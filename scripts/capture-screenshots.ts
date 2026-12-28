import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { projects } from '../src/content';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

async function findExecutable(): Promise<string | undefined> {
  for (const candidate of CHROME_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // continue
    }
  }
  return undefined;
}

async function main(): Promise<void> {
  const executablePath = await findExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1600, height: 1000 },
      deviceScaleFactor: 1,
      colorScheme: 'dark',
    });

    for (const project of projects) {
      const liveLink = project.links.find(
        (link) => link.kind === 'demo' || link.kind === 'website',
      );
      if (!liveLink) {
        console.log(`[skip] ${project.id} (${project.title}) has no live web URL`);
        continue;
      }

      const destPath = path.join(process.cwd(), 'public', project.cover.replace(/^\//, ''));
      await fs.mkdir(path.dirname(destPath), { recursive: true });

      const page = await context.newPage();
      try {
        console.log(`[shot] loading ${liveLink.href} -> ${project.cover}`);
        await page.goto(liveLink.href, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2200);
        const pngBuffer = await page.screenshot({ type: 'png' });
        await sharp(pngBuffer).webp({ quality: 86, effort: 5 }).toFile(destPath);
        const stat = await fs.stat(destPath);
        console.log(`[webp] saved ${project.cover} (${(stat.size / 1024).toFixed(0)} KB)`);
      } catch (err) {
        console.warn(`[warn] failed to capture ${liveLink.href}:`, (err as Error).message);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
