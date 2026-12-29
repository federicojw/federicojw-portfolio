import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT_PATH = path.join(process.cwd(), 'public', 'assets', 'og', 'og-default.png');
const FAVICON_SVG_PATH = path.join(process.cwd(), 'public', 'favicon.svg');
const PROJECT_003_COVER = path.join(
  process.cwd(),
  'public',
  'assets',
  'projects',
  'project-003-cover.webp',
);

/**
 * Packs PNG buffers into a standard multi-size Windows/Browser .ico binary (PNG-in-ICO format,
 * supported by all modern browsers and Googlebot favicon crawler).
 */
function buildIcoFromPngs(entries: Array<{ size: number; png: Buffer }>): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = ICO
  header.writeUInt16LE(entries.length, 4);

  const dirSize = entries.length * 16;
  const dirs: Buffer[] = [];
  let offset = 6 + dirSize;

  for (const { size, png } of entries) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(size >= 256 ? 0 : size, 0);
    dir.writeUInt8(size >= 256 ? 0 : size, 1);
    dir.writeUInt8(0, 2);
    dir.writeUInt8(0, 3);
    dir.writeUInt16LE(1, 4);
    dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirs.push(dir);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirs, ...entries.map((e) => e.png)]);
}

const project003Svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <radialGradient id="bg3" cx="55%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#27272A" />
      <stop offset="55%" stop-color="#111113" />
      <stop offset="100%" stop-color="#0A0A0A" />
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#bg3)" />
  <rect x="64" y="64" width="1472" height="872" rx="28" fill="#121214" stroke="rgba(255,255,255,0.12)" stroke-width="2" />

  <!-- Top bar -->
  <text x="120" y="152" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#FF453A" letter-spacing="3">AUTOMATION PIPELINE · 03</text>
  <text x="120" y="218" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="700" fill="#F5F5F5">Attendance Tracking System</text>
  <text x="120" y="264" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#A1A1AA">Google Forms → Automated Sheet Rules → Color-Coded Attendance Matrix</text>

  <!-- Node 1: Google Forms -->
  <rect x="120" y="340" width="380" height="230" rx="20" fill="#18181B" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
  <text x="156" y="398" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#A1A1AA" letter-spacing="2">INPUT</text>
  <text x="156" y="446" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="700" fill="#F5F5F5">Google Forms</text>
  <text x="156" y="492" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#A1A1AA">Timestamped attendance</text>
  <text x="156" y="524" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#A1A1AA">check-in submissions</text>

  <!-- Connector 1 -->
  <line x1="500" y1="455" x2="610" y2="455" stroke="#FF453A" stroke-width="3" />
  <circle cx="610" cy="455" r="7" fill="#FF453A" />

  <!-- Node 2: Google Sheets Matrix -->
  <rect x="610" y="340" width="870" height="510" rx="20" fill="#18181B" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
  <text x="652" y="398" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#A1A1AA" letter-spacing="2">AUTOMATED SHEET STATUS</text>
  <text x="652" y="446" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="700" fill="#F5F5F5">Live Color-Coded Roster</text>

  <!-- Status Rows -->
  <rect x="652" y="492" width="786" height="68" rx="14" fill="#121214" stroke="rgba(255,255,255,0.08)" />
  <circle cx="690" cy="526" r="10" fill="#30D158" />
  <text x="720" y="534" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#F5F5F5">Present</text>
  <text x="1280" y="534" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#30D158">AUTO-VERIFIED</text>

  <rect x="652" y="576" width="786" height="68" rx="14" fill="#121214" stroke="rgba(255,255,255,0.08)" />
  <circle cx="690" cy="610" r="10" fill="#FF453A" />
  <text x="720" y="618" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#F5F5F5">Absent</text>
  <text x="1280" y="618" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#FF453A">FLAGGED</text>

  <rect x="652" y="660" width="786" height="68" rx="14" fill="#121214" stroke="rgba(255,255,255,0.08)" />
  <circle cx="690" cy="694" r="10" fill="#0A84FF" />
  <text x="720" y="702" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#F5F5F5">Excused</text>
  <text x="1280" y="702" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#0A84FF">LOGGED</text>

  <rect x="652" y="744" width="786" height="68" rx="14" fill="#121214" stroke="rgba(255,255,255,0.08)" />
  <circle cx="690" cy="778" r="10" fill="#FF9F0A" />
  <text x="720" y="786" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#F5F5F5">Sick Leave</text>
  <text x="1280" y="786" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#FF9F0A">RECORDED</text>

  <!-- Summary pill bottom-left -->
  <rect x="120" y="620" width="380" height="230" rx="20" fill="#18181B" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
  <text x="156" y="678" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#FF453A" letter-spacing="2">ZERO MANUAL SORTING</text>
  <text x="156" y="728" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600" fill="#F5F5F5">Instant Formatting</text>
  <text x="156" y="772" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#A1A1AA">Conditional rules classify</text>
  <text x="156" y="804" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#A1A1AA">every response on arrival.</text>
</svg>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="silk" cx="62%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#3F3F46" stop-opacity="0.55" />
      <stop offset="55%" stop-color="#18181B" stop-opacity="0.7" />
      <stop offset="100%" stop-color="#0A0A0A" stop-opacity="1" />
    </radialGradient>
    <linearGradient id="blade" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF453A" stop-opacity="0" />
      <stop offset="30%" stop-color="#FF453A" stop-opacity="1" />
      <stop offset="60%" stop-color="#FFFFFF" stop-opacity="1" />
      <stop offset="100%" stop-color="#FF453A" stop-opacity="0" />
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="#0A0A0A" />
  <rect width="1200" height="630" fill="url(#silk)" />

  <!-- Subtle editorial frame -->
  <rect x="44" y="44" width="1112" height="542" rx="24" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />

  <!-- 12-degree katana slash line -->
  <g transform="translate(0 320) rotate(-12 600 0)">
    <rect x="-80" y="0" width="1360" height="3" fill="url(#blade)" />
  </g>

  <!-- Brand FJ mark -->
  <g transform="translate(88 92) scale(1.6)">
    <path d="M8 9H21V13.5H12.5V18H19.5V22.5H12.5V31H8V9Z" fill="#F5F5F5"/>
    <path d="M27.5 9H32V24.5C32 28.5 29.2 31 24.8 31C22.4 31 20.5 30.2 19.2 28.9L22 25.7C22.7 26.4 23.6 26.8 24.7 26.8C26.5 26.8 27.5 25.8 27.5 24V9Z" fill="#F5F5F5"/>
    <path d="M4 25.5L36 18.7" stroke="#FF453A" stroke-width="2.2" stroke-linecap="round"/>
  </g>

  <text x="92" y="340" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="700" fill="#F5F5F5" letter-spacing="-1.5">
    Federico Justian Wijono
  </text>

  <rect x="94" y="378" width="44" height="3" fill="#FF453A" />
  <text x="156" y="389" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="500" fill="#A1A1AA">
    Software Engineer
  </text>

  <text x="92" y="535" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="500" fill="#71717A" letter-spacing="2">
    FEDERICOJW.MY.ID
  </text>
</svg>`;

async function main() {
  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(OUT_PATH);
  const stat = await fs.stat(OUT_PATH);
  console.log(`[og] ${OUT_PATH} (${(stat.size / 1024).toFixed(1)} KB)`);

  await fs.mkdir(path.dirname(PROJECT_003_COVER), { recursive: true });
  await sharp(Buffer.from(project003Svg))
    .webp({ quality: 88, effort: 5 })
    .toFile(PROJECT_003_COVER);
  const p3 = await fs.stat(PROJECT_003_COVER);
  console.log(`[webp] ${PROJECT_003_COVER} (${(p3.size / 1024).toFixed(1)} KB)`);

  // Generate Google-friendly PNG & ICO favicons + iOS Apple Touch Icon from public/favicon.svg
  const faviconSvg = await fs.readFile(FAVICON_SVG_PATH);
  const publicDir = path.join(process.cwd(), 'public');

  const png32 = await sharp(faviconSvg, { density: 384 }).resize(32, 32).png().toBuffer();
  const png48 = await sharp(faviconSvg, { density: 384 }).resize(48, 48).png().toBuffer();
  const png180 = await sharp(faviconSvg, { density: 384 }).resize(180, 180).png().toBuffer();
  const png192 = await sharp(faviconSvg, { density: 384 }).resize(192, 192).png().toBuffer();
  const icoBuffer = buildIcoFromPngs([
    { size: 32, png: png32 },
    { size: 48, png: png48 },
  ]);

  await Promise.all([
    fs.writeFile(path.join(publicDir, 'icon-48.png'), png48),
    fs.writeFile(path.join(publicDir, 'icon-192.png'), png192),
    fs.writeFile(path.join(publicDir, 'apple-icon.png'), png180),
    fs.writeFile(path.join(publicDir, 'favicon.ico'), icoBuffer),
  ]);
  console.log('[icons] generated favicon.ico, icon-48.png, icon-192.png, apple-icon.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
