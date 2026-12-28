<div align="center">

# `FJ` · Federico Justian Wijono

**Personal Software Engineering, Fullstack Web & Mobile Portfolio — [`federicojw.my.id`](https://federicojw.my.id)**

<p>
  <a href="https://federicojw.my.id">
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
  Obsidian monochrome editorial design, deep crimson katana transitions, custom raw WebGL2 shaders, locked 60fps smooth scroll choreography, and verified Resend email delivery.
</p>

<br />

<img src="public/assets/projects/project-002-cover.webp" alt="Federico Justian Wijono Portfolio — Dark Mode Hero" width="100%" />

</div>

<br />

| Light Mode Editorial | Interactive Contact & Constellation |
| :---: | :---: |
| <img src="public/assets/projects/project-002-light.webp" alt="Light Mode Preview" width="100%" /> | <img src="public/assets/projects/project-002-contact.webp" alt="Contact & Constellation Preview" width="100%" /> |

---

## Table of Contents

- [Overview & Design System](#overview--design-system)
- [Signature Features & Motion](#signature-features--motion)
- [Performance & 60fps Engineering](#performance--60fps-engineering)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Contact API & Security (`/api/contact`)](#contact-api--security-apicontact)
- [Getting Started](#getting-started)
- [Scripts & Quality Checks](#scripts--quality-checks)
- [Updating Portfolio Content](#updating-portfolio-content)
- [Deployment on Vercel](#deployment-on-vercel)

---

## Overview & Design System

This repository powers **[federicojw.my.id](https://federicojw.my.id)** — the personal developer portfolio of **Federico Justian Wijono (Fico)**, Master of Computer Science (Master Track) student at BINUS University focusing on **Software Engineering**, **Fullstack Web**, and **Mobile Development**.

### Color Tokens

| Token | Dark Mode | Light Mode | Role |
| :--- | :---: | :---: | :--- |
| `--bg` | `#0B0B0B` | `#F5F2ED` | Primary obsidian / warm off-white canvas |
| `--bg-elevated` | `#141213` | `#FBF9F6` | Elevated glass surfaces & Contact curtain |
| `--text` | `#F5F2ED` | `#0B0B0B` | Primary high-contrast editorial typography |
| `--accent` | `#8B0D1A` | `#8B0D1A` | Signature Deep Crimson Red (buttons, slashes, active borders) |
| `--accent-text` | `#D92638` | `#8B0D1A` | High-contrast ruby tint for small dark-mode metadata (>5.2:1) |

### Typography
- **Display & Headings:** `Unbounded` (500–800) via `next/font/google`
- **Body & UI:** `Poppins` (300–600) via `next/font/google`

---

## Signature Features & Motion

- **Corner-to-Corner Diagonal Katana Slashes:** Solid GPU-composited Top-Right → Bottom-Left katana beams paired with synchronized katana audio across initial preloader, `/projects/[slug]` route transitions, and Dark ↔ Light mode switches.
- **Laser-Scanner Role Dot + Silent Mini Burst:** Animated Hero role switcher that sweeps left-to-right erasing the active role, pops in a silent crimson shockwave + micro-spark burst, and respawns cleanly for the next title.
- **Raw WebGL2 SilkWaves & Constellation Canvases:** Custom GLSL SilkWaves shader with mouse POV parallax & click ripples behind `<main>`, paired with an interactive Constellation node canvas behind Contact.
- **Unified Tactile Micro-Interactions:**
  - Dual-layer katana crimson sweep + specular glint + kinetic label swap on primary CTAs
  - Cursor-origin double-wave crimson splash on secondary buttons, chips, and filter pills
  - Pointer-tracking crimson spotlight + top light beam across **About**, **Experience**, and **Tech Stack** cards
  - Dual-layer vertical slide-up icons on Core Focus, Tech Stack, and Certification cards
  - **Staggered Dropdown** navigation drawer on mobile viewports
- **EternaCloud Curtain Reveal Footer:** Sticky bottom curtain reveal on desktop (`lg+`) with automatic responsive switch to natural vertical scrolling on mobile devices so nothing is ever clipped.
- **Looping Horizontal Projects Showcase:** Auto-advancing 3D-tilted carousel with blurred side previews, zoom + directional chevron arrows, prefetched `/projects/[slug]` case studies, and direct return scroll back to `#work`.

---

## Performance & 60fps Engineering

| Optimization | Implementation |
| :--- | :--- |
| **Unified Single Ticker** | Lenis (`autoRaf: false`), GSAP `ScrollTrigger`, and `SilkBackground` WebGL2 run in lockstep on one `gsap.ticker` loop — zero competing `requestAnimationFrame` tearing. |
| **Smart GPU Budgeting** | `SilkBackground` renders at `0.72×` internal resolution (~48% fewer fragment pixels, upscaled bilinearly) and both WebGL2 canvases auto-pause via `IntersectionObserver` when offscreen or hidden. |
| **Zero-Reflow Scroll Spy** | `Navbar` caches section offsets on mount/resize/tab-switch, evaluates in `requestAnimationFrame`, updates React state only on section change, and pauses URL updates during route transitions. |
| **Lag-Free Theme Switch** | Atomic `data-theme` swap mid-slash with zero wildcard `* { transition }` repaint storms and pure GPU `transform + opacity` diagonal blade rendering. |
| **Native Curtain Clip** | CSS `overflow: clip` on `<main>` replaces heavy full-page `clip-path` raster masks while keeping `position: sticky` active. |
| **Zero Transform Conflict** | Hero ScrollTrigger outro and pointer parallax run on nested isolated wrapper refs so portrait frames never jitter. |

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
│   ├── globals.css                # Design tokens (#0B0B0B / #8B0D1A / #F5F2ED) & keyframes
│   ├── layout.tsx                 # Fonts, metadata, Loader, ThemeSlash, Cursor, SmoothScroll
│   └── page.tsx                   # Home composition + EternaCloud curtain reveal
├── components/
│   ├── motion/                    # SmoothScroll, Reveal, SplitReveal, Magnetic, HoverSwapText
│   ├── project/                   # ProjectCarousel & dynamic ProjectLinks
│   ├── sections/                  # Navbar, Hero, Work, About, Experience, Skills, Learning, ContactFooter
│   ├── system/                    # Loader, RouteTransition, ThemeToggle, ThemeSlashEffect, Silk & Constellation WebGL2, Cursor
│   └── ui/                        # Button (katana & cursor-splash), Chip, AutoSlider, BrandMark, SocialIcon, Toast
├── content/                       # Single source of truth (zero hardcoded component copy)
│   ├── profile.ts                 # Bio, role cycle, expertise, languages, CV path
│   ├── projects.ts                # Projects, tech stacks, live/GitHub links & case studies
│   ├── experience.ts              # Work, Organization & Volunteer entries with multi-image sliders
│   ├── skills.ts                  # Tech Stack & Toolbox groups
│   ├── education.ts               # Academic history & GPA
│   ├── credentials.ts             # Verified certificates & achievements
│   ├── socials.ts                 # Contact & social directory
│   └── schema.ts                  # Zod validation schemas
├── hooks/                         # useTheme, useReducedMotion, usePointerFine, useLoopIndex
└── lib/                           # gsap, katanaGeometry, smoothScrollTo, audio preload/playback, cn, loop
tests/
├── unit/                          # Vitest schema, security & loop math tests
└── e2e/                           # Playwright desktop-1440 & mobile-360 E2E suite
```

---

## Contact API & Security (`/api/contact`)

- **Strict Validation:** Server-side Zod validation (`contactSubmissionSchema`) runs before rate-limit accounting so typos never waste quota.
- **Anti-Spam & Abuse Guards:** Hidden honeypot field (`website`) silently drops bot submissions alongside per-IP rate limiting (`5 requests / 10 min` in production).
- **Clean Monochrome Notifications:** Normalizes sender names to `UPPERCASE` and emails to `lowercase`, escapes all HTML safely, and sends crisp Black & White emails with direct `Reply-To` headers.
- **Resilient Delivery:** Deterministic per-minute `Idempotency-Key` headers and exponential backoff retries on `429` / `5xx` responses from Resend.

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/federicojw/federicojw-portfolio.git
cd federicojw-portfolio
npm install
# or: pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` in the project root:

```env
RESEND_API_KEY=re_your_api_key_here
CONTACT_FROM_EMAIL="Federico Portfolio <contact@federicojw.my.id>"
CONTACT_TO_EMAIL="federicojwwork@gmail.com"
```

> Never commit `.env.local` — it is ignored by `.gitignore`.

### 3. Run Locally

```bash
npm run dev
# or: pnpm dev
```

- **Desktop:** [`http://localhost:3000`](http://localhost:3000)
- **Mobile on same Wi-Fi (LAN):** `http://<your-local-ip>:3000` (`allowedDevOrigins` is preconfigured in `next.config.ts`).

---

## Scripts & Quality Checks

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js 16 Turbopack dev server |
| `npm run build` | Build optimized production bundle & SSG routes |
| `npm run lint` | Run ESLint static analysis |
| `npm run typecheck` | Run Next.js `typegen` + `tsc --noEmit` strict check |
| `npm test` | Run Vitest unit & content validation tests |
| `npm run test:e2e` | Run Playwright E2E suite (`desktop-1440` & `mobile-360`) |
| `npm run images` | Optimize local assets into `.webp` |

---

## Updating Portfolio Content

All portfolio data lives in `src/content/` and is validated by Zod + Vitest:

- **Projects (`src/content/projects.ts`):** Drop `.webp` images into `public/assets/projects/`, set `published: true`, and configure any combination of `demo`, `github`, `website`, `playstore`, or `appstore` links.
- **Experience (`src/content/experience.ts`):** Supports `work`, `organization`, and `volunteer` categories with single or multi-image auto-sliders.
- **Skills (`src/content/skills.ts`):** Updates both the continuous dual-row marquee and the four interactive spotlight cards automatically.
- **Resume (`public/assets/docs/Federico_Justian_Wijono_CV.pdf`):** Replace the PDF directly to update the Hero `Download Resume` button.

---

## Deployment on Vercel

1. Connect `federicojw/federicojw-portfolio` in **Vercel** and verify **Framework Preset** is set to **Next.js** (keep Build Command & Output Directory at defaults).
2. Add `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL` under **Project Settings → Environment Variables**.
3. Attach `federicojw.my.id` — SSL, edge caching, and serverless `/api/contact` work out of the box on the free Hobby tier.

---

<div align="center">

Engineered by **[Federico Justian Wijono](https://federicojw.my.id)** · [GitHub](https://github.com/federicojw) · [LinkedIn](https://linkedin.com/in/federicojw) · [Instagram](https://www.instagram.com/federicojw/) · [Threads](https://www.threads.com/@federicojw)

</div>
