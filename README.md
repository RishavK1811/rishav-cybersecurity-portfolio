# Rishav Kumar — Cybersecurity Portfolio

[![React](https://img.shields.io/badge/React-19-blue.svg?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-blue.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Personal cybersecurity and systems portfolio for **Rishav Kumar** — BCA student (2025–2028) at CIMAGE Group of Institutions, Patna, focused on defensive security, SOC workflows, Python utilities, and network fundamentals.

---

## Overview

This repository hosts a static React portfolio presenting verified security tooling, technical skills, coursework progression, and verified credentials. Designed around a dark obsidian (`#05070A` / `#0B0F16`) and Signal Emerald (`#10B981`) aesthetic, it emphasizes clear technical documentation over filler.

- **Email**: [kumar.rishav.official01@gmail.com](mailto:kumar.rishav.official01@gmail.com)
- **GitHub**: [github.com/RishavK1811](https://github.com/RishavK1811)
- **LinkedIn**: [linkedin.com/in/rishav-kumar-317134368](https://www.linkedin.com/in/rishav-kumar-317134368/)

---

## Key Features

- **Interactive CLI Terminal**: Embedded workstation terminal in the hero section supporting commands (`help`, `whoami`, `skills`, `projects`, `certs`, `contact`, `download-cv`, `clear`), keyboard history (`ArrowUp` / `ArrowDown` / `Ctrl+L`), and quick-run pills.
- **Command Palette (`Cmd+K` / `Ctrl+K`)**: Keyboard-first quick switcher with live filtering across navigation anchors, published project case studies, resume download, and one-click clipboard actions backed by animated toast notifications.
- **Motion & Interactive Surfaces**: Scroll progress bar, cursor-tracked `SpotlightCard` surfaces, Bento-grid About layout, animated domain filtering in Skills (`AnimatePresence`), and reduced-motion respect via `MotionConfig`.
- **Serverless Contact Pipeline**: Web3Forms AJAX contact form with client-side field validation, honeypot spam field, and accessible status alerts.
- **SEO & Deep-Link Support**: Open Graph / Twitter Card PNG preview (`og-banner.png`), JSON-LD schemas (`Person`, `WebSite`), `vercel.json` SPA rewrites, and `scripts/generate-gh-fallback.js` for static hosting fallbacks.

---

## Tech Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend Core** | React 19, TypeScript 7, Vite 8 |
| **Styling & Motion** | Tailwind CSS v4, CSS Custom Properties, Framer Motion |
| **Typography** | Plus Jakarta Sans, Inter, JetBrains Mono |
| **Icons** | Lucide React |
| **Routing & Analytics** | React Router v7, Vercel Analytics |
| **Contact Delivery** | Web3Forms AJAX API |

---

## Local Setup & Development

### 1. Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### 2. Clone the Repository
```bash
git clone https://github.com/RishavK1811/rishav-cybersecurity-portfolio.git
cd rishav-cybersecurity-portfolio
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Copy the example environment file and add your Web3Forms access key:
```bash
cp .env.example .env
```
Edit `.env`:
```env
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key_here
```
*(You can obtain a free access key at [web3forms.com](https://web3forms.com).)*

### 5. Launch Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Verification & Build Commands

- **Type Check**: Validate TypeScript types across all modules:
  ```bash
  npm run typecheck
  ```
- **Production Build**: Type-checks, builds assets into `dist/`, and runs `scripts/generate-gh-fallback.js`:
  ```bash
  npm run build
  ```
- **Preview Production Build**:
  ```bash
  npm run preview
  ```
- **GitHub Pages Build**: Builds with subpath base configuration (`GITHUB_PAGES=true`):
  ```bash
  npm run build:gh-pages
  ```

---

## Deployment Guide

### Option 1: Vercel (Recommended)
1. Push your repository to GitHub.
2. Import the project into the [Vercel Dashboard](https://vercel.com/dashboard).
3. Root `vercel.json` automatically configures SPA rewrites to `/index.html` for deep links such as `/projects/password-security-checker`.
4. Under **Settings > Environment Variables**, add `VITE_WEB3FORMS_ACCESS_KEY`.
5. Deploy (`npm run build` -> `dist`).

### Option 2: GitHub Pages
1. Run or configure CI with `npm run build:gh-pages` (`GITHUB_PAGES=true`).
2. `scripts/generate-gh-fallback.js` writes `dist/404.html` and `dist/sitemap.xml` / `dist/robots.txt` automatically.

---

## Project Structure

```text
├── public/                 # Static assets (favicon.svg, og-banner.png/.svg, resume.pdf, robots.txt, sitemap.xml)
├── scripts/                # Build scripts (generate-gh-fallback.js)
├── src/
│   ├── components/         # Page sections, CommandPalette, Navigation, Terminal, ui/ primitives
│   ├── data/               # Centralized portfolio content & schema types (portfolio.ts)
│   ├── hooks/              # Custom React hooks (useReveal.ts)
│   ├── pages/              # Home, ProjectDetail, NotFound
│   ├── utils/              # SEO & metadata helpers (seo.ts)
│   ├── App.tsx             # Root application shell, MotionConfig, ToastProvider & routes
│   ├── index.css           # Tailwind CSS v4 entry & Obsidian / Signal Emerald tokens
│   └── main.tsx            # Application entry point
├── .env.example            # Environment variable template
├── index.html              # HTML shell with Open Graph, Twitter Card & JSON-LD schemas
├── LICENSE                 # MIT License
├── vercel.json             # Vercel SPA rewrite configuration
└── vite.config.ts          # Vite & Tailwind CSS plugin configuration
```

---

## License & Attribution

Designed and maintained by **Rishav Kumar**. Released under the [MIT License](LICENSE).
