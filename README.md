<div align="center">

# `FJ` · Federico Justian Wijono

**Personal Software Engineering, Fullstack Web & Mobile Portfolio — [`www.federicojw.my.id`](https://www.federicojw.my.id)**

<p>
  <a href="https://www.federicojw.my.id">
    <img src="https://img.shields.io/badge/Live-federicojw.my.id-8B0D1A?style=for-the-badge&logo=vercel&logoColor=F5F2ED" alt="Live Site" />
  </a>
  <img src="https://img.shields.io/badge/Next.js-16-0B0B0B?style=for-the-badge&logo=nextdotjs&logoColor=F5F2ED" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-0B0B0B?style=for-the-badge&logo=react&logoColor=F5F2ED" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-0B0B0B?style=for-the-badge&logo=typescript&logoColor=F5F2ED" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0B0B0B?style=for-the-badge&logo=tailwindcss&logoColor=F5F2ED" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/GSAP_%2B_Lenis-60fps-8B0D1A?style=for-the-badge&logo=greensock&logoColor=F5F2ED" alt="GSAP & Lenis" />
  <img src="https://img.shields.io/badge/Resend-Verified_Domain-0B0B0B?style=for-the-badge&logo=resend&logoColor=F5F2ED" alt="Resend Email" />
</p>

<p>
  Dynamic 9-palette × 9-canvas dark & light theme engine with seamless anti-repeat auto-shuffle, custom raw WebGL2 shaders & interactive Canvas simulations, unified 60fps GSAP + Lenis motion, and verified custom-domain email delivery via Resend.
</p>

<br />

<img src="public/assets/projects/project-002-cover.webp" alt="Federico Justian Wijono Portfolio — Dark Mode Hero" width="100%" />

</div>

<br />

| Light Mode | Interactive Contact & Constellation |
| :---: | :---: |
| <img src="public/assets/projects/project-002-light.webp" alt="Light Mode Preview" width="100%" /> | <img src="public/assets/projects/project-002-contact.webp" alt="Contact & Constellation Preview" width="100%" /> |

---

## Table of Contents

- [Overview & Design System](#overview--design-system)
- [Key Features & Motion](#key-features--motion)
- [Performance & 60fps Engineering](#performance--60fps-engineering)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Contact API & Security (`/api/contact`)](#contact-api--security-apicontact)
- [Getting Started](#getting-started)
- [Scripts & Quality Checks](#scripts--quality-checks)
- [Updating Portfolio Content](#updating-portfolio-content)
- [Deployment on Vercel](#deployment-on-vercel)
- [License](#license)

---

## Overview & Design System

This repository powers **[www.federicojw.my.id](https://www.federicojw.my.id)** — the personal developer portfolio of **Federico Justian Wijono (Fico)**, Master of Computer Science (Master Track) student at BINUS University focusing on **Software Engineering**, **Fullstack Web**, and **Mobile Development**.

### Color Tokens, 9 Curated Palettes & 9 Interactive Canvases

Built on a full CSS custom-property token architecture (`--bg`, `--bg-elevated`, `--text`, `--accent`, `--accent-text`, `--accent-rgb`, `--accent-bright-rgb`, plus synced WebGL2 & Canvas2D uniforms) supporting **9 Dark & Light Color Palettes** × **9 Interactive Backgrounds** (**162 unique Dark/Light combinations**):

- **9 Palettes (`Colors` tab):** `Crimson Obsidian` · `Zir Electric Blue` · `Velvet Scarlet` · `Berry Rose` · `Ocean Frost` · `Monochrome Stealth` · `Caesar Burgundy` · `Elan Crimson` · `Nordic Slate`
- **9 Interactive Canvases (`Canvas` tab):** `Silk Waves` · `Mesh Halo` · `Topo Contours` · `Ripple Grid` · `Plasma Ribbon` · `Liquid Orbs` · `Binary Matrix` · `Game of Life` · `Gravity Swarm`

| Base Token (`Crimson Obsidian`) | Dark Mode | Light Mode | Role |
| :--- | :---: | :---: | :--- |
| `--bg` | `#0B0B0B` | `#F5F2ED` | Primary obsidian / warm off-white canvas |
| `--bg-elevated` | `#141213` | `#FBF9F6` | Elevated glass surfaces & Contact curtain |
| `--text` | `#F5F2ED` | `#0B0B0B` | Primary high-contrast typography |
| `--accent` | `#8B0D1A` | `#8B0D1A` | Primary accent (buttons, slashes, active borders) |
| `--accent-text` | `#D92638` | `#8B0D1A` | High-contrast accent tint for small dark-mode metadata (>5.2:1) |

### Typography
- **Display & Headings:** `Unbounded` (500–800) via `next/font/google`
- **Body & UI:** `Poppins` (300–600) via `next/font/google`

---

## Key Features & Motion

- **Dynamic 9-Palette × 9-Canvas Theme Engine & Seamless Auto-Shuffle:** Anti-repeat shuffle for both color palettes and interactive backgrounds runs pre-paint on every visit and refresh (`theme-init.js`) and swaps behind sealed diagonal curtains on route transitions (`RouteTransition`) with zero flash or double slashes, paired with a unified `Theme` dropdown (`Colors (9)` & `Canvas (9)` tabs) that morphs shaders, katana beams, spotlights, and buttons in unison.
- **9 Interactive WebGL2 & Canvas2D Backgrounds (+ Constellation Contact):** Custom zero-dependency GLSL shaders (`Silk Waves`, `Mesh Halo`, `Topo Contours`, `Ripple Grid`, `Plasma Ribbon`, cursor-merging `Liquid Orbs`, and `Binary Matrix` with 4-way CPU data-bus traces + Manhattan bit-flip click waves) alongside stateful 60fps Canvas simulations (playable Conway's `Game of Life` where hover paints cells & click spawns bursts, and `Gravity Swarm` orbital particles) — all synced to every Dark & Light palette, plus an interactive Constellation node canvas behind Contact.
- **Corner-to-Corner Diagonal Katana Slashes:** GPU-composited Top-Right → Bottom-Left katana beams paired with synchronized katana audio across initial preloader, `/projects/[slug]` route transitions, palette/canvas selections, and Dark ↔ Light mode switches.
- **Laser-Scanner Role Switcher:** Animated Hero role dot that sweeps left-to-right erasing the active title, detonates in a vivid theme-aware silent shockwave + glowing flash + 10-spark burst, and reveals the next role cleanly.
- **Tactile Micro-Interactions:**
  - Dual-layer katana sweep + specular glint + label swap on primary CTAs
  - Cursor-origin accent splash on secondary buttons, chips, and filter tabs
  - Pointer-tracking spotlight + top highlight beam across **About**, **Experience**, and **Tech Stack** cards
  - Dual-layer vertical slide-up icons on Core Focus, Tech Stack, and Certification cards
  - Staggered dropdown navigation drawer on mobile viewports & Theme dropdown on desktop/mobile
- **Sticky Curtain-Reveal Footer:** Sticky bottom curtain reveal on desktop (`lg+`) that switches automatically to natural vertical scrolling on mobile viewports so Contact content never clips.
- **Looping Horizontal Projects Showcase:** Auto-advancing 3D-tilted carousel with blurred side previews, directional controls, statically generated `/projects/[slug]` case studies, and direct anchor scroll restoration back to `#work`.

---

## Performance & 60fps Engineering

| Optimization | Implementation |
| :--- | :--- |
| **Unified Single Ticker** | Lenis (`autoRaf: false`), GSAP `ScrollTrigger`, and `SilkBackground` WebGL2 run in lockstep on one `gsap.ticker` loop — zero competing `requestAnimationFrame` tearing. |
| **Smart GPU Budgeting** | `SilkBackground` renders at `0.72×` internal resolution (~48% fewer fragment pixels, upscaled bilinearly) and both WebGL2 canvases auto-pause via `IntersectionObserver` when offscreen or hidden. |
| **Zero-Reflow Scroll Spy** | `Navbar` caches section offsets on mount/resize/tab-switch, evaluates in `requestAnimationFrame`, updates React state only on section change, and pauses URL updates during route transitions. |
| **Zero-Flash Theme & Canvas Engine** | Pre-hydration `theme-init.js` initializes Dark/Light mode plus anti-repeat shuffled `data-palette` and `data-bg` before first paint; live swaps run atomically mid-katana slash with zero wildcard `* { transition }` repaint storms. |
| **Native Curtain Clip** | CSS `overflow: clip` on `<main>` replaces heavy full-page `clip-path` raster masks while keeping `position: sticky` active. |
| **Isolated Transform Layers** | Hero ScrollTrigger outro and pointer parallax run on nested isolated wrapper refs so portrait frames never conflict or jitter. |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core** | Next.js 16 (App Router, Turbopack), React 19, TypeScript (`strict`, `noUncheckedIndexedAccess`) |
| **Styling** | Tailwind CSS v4 (`@theme inline`), CSS custom properties |
| **Motion & Graphics** | GSAP 3 (`ScrollTrigger`, `SplitText`, `@gsap/react`), Lenis (`lenis/react`), Raw WebGL2 GLSL |
| **Validation** | Zod 4 typed content & API schemas |
| **Email Delivery** | Resend REST API with verified domain `federicojw.my.id` |
| **Quality & Testing** | ESLint, Vitest (unit & content hygiene), Playwright (1440px desktop & 360px mobile E2E) |
| **Hosting** | Vercel (Free Hobby Tier) |

---

## Project Architecture

```text
src/
├── app/
│   ├── api/contact/route.ts       # Resend serverless email route (Zod, rate limit, honeypot, retry)
│   ├── projects/[slug]/page.tsx   # SSG project case studies with shared route-aware Navbar
│   ├── globals.css                # Design tokens (9 Dark/Light palettes) & keyframes
│   ├── layout.tsx                 # Fonts, metadata, JSON-LD, Loader, ThemeSlash, Cursor, SmoothScroll
│   └── page.tsx                   # Home composition + sticky curtain-reveal footer
├── components/
│   ├── motion/                    # SmoothScroll, Reveal, SplitReveal, Magnetic, HoverSwapText
│   ├── project/                   # ProjectCarousel & dynamic ProjectLinks
│   ├── sections/                  # Navbar, Hero, Work, About, Experience, Skills, Learning, ContactFooter
│   ├── system/                    # Loader, RouteTransition, ThemePicker, ThemeToggle, ThemeSlashEffect, BackgroundCanvas, Silk/Shader/InteractiveCanvas/Constellation, Cursor
│   └── ui/                        # Button (katana & cursor-splash), Chip, AutoSlider, BrandMark, SocialIcon, Toast
├── content/                       # Centralized Zod-validated content layer
│   ├── profile.ts                 # Bio, role cycle, expertise, languages, CV path
│   ├── projects.ts                # Projects, tech stacks, live/GitHub links & case studies
│   ├── experience.ts              # Work, Organization & Volunteer entries with multi-image sliders
│   ├── skills.ts                  # Tech Stack & Toolbox groups
│   ├── education.ts               # Academic history & GPA
│   ├── credentials.ts             # Verified certificates & achievements
│   ├── socials.ts                 # Contact & social directory
│   └── schema.ts                  # Zod validation schemas
├── hooks/                         # useTheme, usePalette, useBackground, useReducedMotion, usePointerFine, useLoopIndex
└── lib/                           # gsap, palettes, jsonLd, katanaGeometry, smoothScrollTo, audio preload/playback, cn, loop
tests/
├── unit/                          # Vitest schema, security & loop math tests
└── e2e/                           # Playwright desktop-1440 & mobile-360 E2E suite
```

---

## Contact API & Security (`/api/contact`)

- **Strict Validation:** Server-side Zod validation (`contactSubmissionSchema`) runs before rate-limit accounting so input typos never waste quota.
- **Anti-Spam & Abuse Guards:** Hidden honeypot field (`website`) silently drops bot submissions alongside per-IP in-memory rate limiting (`5 requests / 10 min` per serverless instance in production).
- **Safe HTML Notifications:** Normalizes sender names to `UPPERCASE` and emails to `lowercase`, escapes all HTML entities, and sends monochrome notifications with direct `Reply-To` headers.
- **Resilient Delivery:** Deterministic per-minute `Idempotency-Key` headers and exponential backoff retries on `429` / `5xx` responses from Resend.

---

## Getting Started

> This repository uses **`pnpm` (`pnpm@10.6.5`)** with `pnpm-lock.yaml`.

### 1. Clone & Install

```bash
git clone https://github.com/federicojw/federicojw-portfolio.git
cd federicojw-portfolio
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` in the project root:

```env
RESEND_API_KEY=re_your_api_key_here
CONTACT_FROM_EMAIL="Federico Portfolio <contact@federicojw.my.id>"
CONTACT_TO_EMAIL="your-inbox@example.com"
```

> Never commit `.env.local` — it is ignored by `.gitignore`.

### 3. Run Locally

```bash
pnpm dev
```

- **Desktop:** [`http://localhost:3000`](http://localhost:3000)
- **Mobile on same Wi-Fi (LAN):** `http://<your-local-ip>:3000` (`allowedDevOrigins` is preconfigured in `next.config.ts`).

---

## Scripts & Quality Checks

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start Next.js 16 Turbopack dev server |
| `pnpm build` | Build production bundle & SSG routes |
| `pnpm lint` | Run ESLint static analysis |
| `pnpm typecheck` | Run Next.js `typegen` + `tsc --noEmit` strict check |
| `pnpm test` | Run Vitest unit & content validation tests |
| `pnpm test:e2e` | Run Playwright E2E suite (`desktop-1440` & `mobile-360`) |
| `pnpm images` | Optimize local assets into `.webp` |

---

## Updating Portfolio Content

All portfolio data lives in `src/content/` and is validated by Zod + Vitest (see [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) for the full guide):

- **Projects (`src/content/projects.ts`):** Drop `.webp` images into `public/assets/projects/`, set `published: true`, and configure any combination of `demo`, `github`, `website`, `playstore`, `appstore`, or `download` links.
- **Experience (`src/content/experience.ts`):** Supports `work`, `organization`, and `volunteer` categories with single or multi-image auto-sliders (`{ src, caption }`).
- **Skills (`src/content/skills.ts`):** Updates both the continuous dual-row marquee and the four interactive spotlight cards automatically.
- **Resume (`public/assets/docs/Federico_Justian_Wijono_CV.pdf`):** Replace the PDF directly to update the Hero `Download Resume` button.

---

## Deployment on Vercel

1. Connect `federicojw/federicojw-portfolio` in **Vercel** and verify **Framework Preset** is set to **Next.js** (keep Build Command & Output Directory at defaults).
2. Add `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL` under **Project Settings → Environment Variables**.
3. Attach `www.federicojw.my.id` (with `federicojw.my.id` redirecting cleanly) — SSL, edge caching, security headers (`vercel.json`), and serverless `/api/contact` work out of the box on the free Hobby tier.

---

## License

Released under the [MIT License](LICENSE). Feel free to learn from the architecture and shader setup — please replace all personal content, branding, and assets if you adapt the template.

---

<div align="center">

Engineered by **[Federico Justian Wijono](https://www.federicojw.my.id)** · [GitHub](https://github.com/federicojw) · [LinkedIn](https://linkedin.com/in/federicojw) · [Instagram](https://www.instagram.com/federicojw/) · [Threads](https://www.threads.com/@federicojw)

</div>
