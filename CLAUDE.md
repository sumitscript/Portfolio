# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Single-page personal portfolio for Sumit Soni. Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + shadcn/ui. The project was scaffolded with v0.app (see `generator` in `app/layout.tsx` and the v0 entries in `.gitignore`).

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml`).

```sh
pnpm install
pnpm dev      # dev server at http://localhost:3000
pnpm build    # production build
pnpm start    # serve the production build
pnpm lint     # runs `eslint .` — but eslint is NOT installed and there is no eslint config
pnpm test     # next build, then node:test integration tests in tests/*.test.mjs
```

- Tests (`tests/agent-readiness.test.mjs`) start `next start` on a random port and check every crawler/agent endpoint over HTTP. To skip the rebuild: `node --test "tests/*.test.mjs"`. Run a single test with `--test-name-pattern="<name>"`.
- `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so `pnpm build` will not catch type errors. Type-check explicitly with `pnpm exec tsc --noEmit`.
- `images.unoptimized: true` is also set; `next/image` does no optimization.

## Architecture

- `app/page.tsx` is the entire site: a client component rendering a hero heading, social links and an email link. `app/layout.tsx` sets metadata, loads Geist fonts and mounts Vercel `<Analytics />`.
- `components/ui/` is mostly stock shadcn/ui ("new-york" style, neutral base, lucide icons, configured in `components.json`). Most of it is unused by the page; add new ones with `pnpm dlx shadcn@latest add <name>`.
- The two components the page actually uses are custom Aceternity-style animated components built on `motion/react` (the `motion` package, not `framer-motion`):
  - `encrypted-text.tsx` scrambles characters, then reveals the text one character at a time once it scrolls into view.
  - `link-preview.tsx` is a Radix HoverCard that shows a screenshot of the target URL. Unless `isStatic` + `imageSrc` are passed, the screenshot is fetched at runtime from `api.microlink.io`, with params encoded via `qss`.
- **`lib/site.ts` is the single source of profile facts** (bio, skills, projects, links, `SITE_URL`). The visually hidden (`sr-only`) section of `app/page.tsx`, the markdown homepage, `/llms.txt` and the Person JSON-LD in `app/layout.tsx` are all generated from it, so edit facts there.
- Crawler and agent discovery:
  - Static and generated files: `public/robots.txt` (AI bot rules and `Content-Signal`), `app/sitemap.ts`, `app/llms.txt/route.ts` and `app/opengraph-image.tsx`.
  - `Link` headers on `/` are set in `next.config.mjs`.
  - `proxy.ts` (Next 16's renamed middleware) handles requests whose `Accept` prefers `text/markdown`. Paths in `MARKDOWN_ROUTES` go to their markdown route (`/` → `app/index.md/route.ts`). Every other extensionless path gets the markdown 404 in `app/not-found.md/route.ts`. **When you add a page, add its markdown route to `MARKDOWN_ROUTES`**, or agents will get a 404 for it.
- The H1 has an `sr-only` copy of the greeting, and the animated `EncryptedText` is `aria-hidden`, because the animation server-renders scrambled characters.
- Path alias `@/*` maps to the repo root. Use `cn()` from `@/lib/utils` (clsx + tailwind-merge) for class merging.

## Styling

- Tailwind v4 via `@tailwindcss/postcss`. There is no `tailwind.config`; the theme lives in CSS in `app/globals.css` (oklch CSS variables on `:root`/`.dark`, plus `tw-animate-css`).
- `styles/globals.css` is an unused duplicate. Edit `app/globals.css`, which is the one imported by the layout and referenced by `components.json`.
- The page hard-codes a black background with neutral text colors rather than using the theme tokens. `next-themes`/`ThemeProvider` exists but is not mounted.

## Gotchas

- `public/` has no icon files, but `app/layout.tsx` references `/icon-light-32x32.png`, `/icon-dark-32x32.png`, `/icon.svg` and `/apple-icon.png`, so those 404 until the assets are added.
- `hooks/` and `components/ui/` both contain `use-mobile` and `use-toast` copies (a shadcn scaffolding artifact). Import from `@/hooks/...`.
