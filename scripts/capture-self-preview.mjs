import { spawn } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';

const CWD = process.cwd();
const OUT_DIR = path.join(CWD, 'public/assets/projects');
const require = createRequire(`${CWD}/package.json`);
const { chromium } = require('@playwright/test');
const sharp = require('sharp');

const server = spawn(
  'cmd.exe',
  ['/c', '.\\node_modules\\.bin\\next.cmd', 'start', '-H', '127.0.0.1', '-p', '4175'],
  { cwd: CWD, stdio: 'pipe' },
);

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Server timeout — run `pnpm build` first.');
}

async function freezeRoleLabel(page) {
  await page.evaluate(() => {
    const roleWrap = document.querySelector('#home [aria-label^="Role:"]');
    if (!(roleWrap instanceof HTMLElement)) return;
    roleWrap.style.opacity = '1';
    roleWrap.style.transform = 'none';
    const children = Array.from(roleWrap.children);
    const dot = children[0];
    const txt = children[children.length - 1];
    if (dot instanceof HTMLElement) {
      dot.style.transform = 'none';
      dot.style.opacity = '1';
    }
    if (txt instanceof HTMLElement) {
      txt.style.clipPath = 'inset(0 0% 0 0)';
      txt.style.opacity = '1';
      txt.textContent = 'Software & Fullstack Engineer';
    }
  });
  await page.waitForTimeout(150);
}

async function saveWebp(buffer, filename) {
  await sharp(buffer)
    .resize(1600, 1000, { fit: 'cover', position: 'centre' })
    .webp({ quality: 88 })
    .toFile(path.join(OUT_DIR, filename));
}

try {
  await waitForServer('http://127.0.0.1:4175/');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => !document.querySelector('.fjw-loader'), { timeout: 6000 });
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.setAttribute('data-palette', 'default');
    });
    await page.waitForTimeout(800);
    await freezeRoleLabel(page);
    await saveWebp(await page.screenshot({ type: 'png' }), 'project-002-cover.webp');

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(700);
    await saveWebp(await page.screenshot({ type: 'png' }), 'project-002-contact.webp');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(350);
    await page.getByRole('button', { name: /Switch to light mode/i }).click();
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      document.dispatchEvent(new MouseEvent('mouseleave'));
    });
    await page.waitForTimeout(750);
    await freezeRoleLabel(page);
    await saveWebp(await page.screenshot({ type: 'png' }), 'project-002-light.webp');

    await ctx.close();
    console.log('Saved crisp WebP gallery: project-002-cover.webp, project-002-light.webp, project-002-contact.webp');
  } finally {
    await browser.close();
  }
} finally {
  spawn('taskkill', ['/pid', String(server.pid), '/f', '/t']);
}
