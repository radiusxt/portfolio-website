# AGENTS.md

Guidance for AI agents working in this repository.

## Project

Personal portfolio site for a software engineer and sports photographer, deployed on Vercel at
https://hyperdrivemedia.co. Pages: home (`/`), about (`/about`), work/case studies (`/work`,
`/work/[slug]`) and photo gallery (`/gallery`).

## Tech stack

| Area | Framework / library |
| --- | --- |
| Framework | **Next.js 16** (App Router, `src/app`) |
| UI runtime | **React 19** |
| Language | **TypeScript** (strict), path alias `@/*` → `src/*` |
| Design system | **Once UI** (`@once-ui-system/core` **1.7.x**): layout primitives, components, theming, `Meta`/`Schema` SEO helpers |
| Styling | Once UI tokens + **Sass** CSS modules (`*.module.scss`), shared breakpoints in `src/components/breakpoints.scss` |
| Content | **MDX** via `next-mdx-remote` (RSC) + `gray-matter` frontmatter |
| Animation | **GSAP** (about/work sections), **Lenis** smooth scrolling, Once UI `RevealFx`/`Particle` |
| Email | **Resend** (sending) + **Emailable** (address verification) in `/api/contact` |
| Analytics | `@vercel/analytics`, `@vercel/speed-insights` |
| Icons | `react-icons`, registered in `src/resources/icons.ts` |
| Lint / format | **Biome** (no ESLint config is used, despite `eslint` in devDependencies) |
| Package manager | **pnpm** (`packageManager: pnpm@12`), Node **24.x** |

`recharts`, `prismjs` and `compressorjs` are not imported directly. Once UI needs them for
charts, `CodeBlock` and `MediaUpload`, so don't remove them.

## Commands

```sh
pnpm install        # install dependencies (use pnpm only, never npm/yarn)
pnpm dev            # dev server at http://localhost:3000
pnpm build          # production build (also the type check)
pnpm lint           # biome lint .
pnpm biome-write    # biome format --write .
```

There is no test suite. Verify changes with `pnpm lint` and `pnpm build`, and check UI changes in
`pnpm dev`.

## Layout

```
src/
  app/                    Next.js App Router
    layout.tsx            Root layout: theme init script, Providers, Header/Footer, RouteGuard
    page.tsx, about/, gallery/, work/
    work/[slug]/page.tsx  Case-study page (statically generated from MDX)
    work/projects/*.mdx   Case-study content, one file per project (slug = filename)
    api/
      contact/            Contact form → Emailable verify → Resend email
      authenticate/       Password login, sets httpOnly `authToken` cookie
      check-auth/         Checks the auth cookie for protected routes
      og/                 Open Graph image generate / fetch / proxy
    robots.ts, sitemap.ts
  components/             Shared components (+ about/, gallery/, work/ section folders)
    mdx.tsx               CustomMDX: maps MDX elements to Once UI components
  resources/
    content.tsx           All site copy and data (person, social, home, about, work, gallery)
    once-ui.config.ts     baseURL, enabled routes, protectedRoutes, fonts, theme/style, schema
    icons.ts              Icon library passed to Once UI's IconProvider
  types/                  Config and content types
  utils/                  getPosts() (MDX loader, server-only), formatDate
  lib/github.ts           GitHub contributions + latest-commit fetchers (ISR-cached)
public/images/            brand/, projects/<project>/, gallery/
```

## Conventions

- **Import through the barrels**: `@/components`, `@/resources`, `@/utils`, `@/lib`, `@/types`.
  When you add a component, export it from the folder's `index.ts`.
- **Build UI with Once UI primitives** (`Column`, `Row`, `Flex`, `Text`, `Heading`, `Media`, ...)
  and their props for spacing and layout. Reach for a `*.module.scss` file only for what the
  props can't express.
- **Server components by default.** Add `"use client"` only where hooks, browser APIs, GSAP or
  Lenis are needed.
- **Next.js 16 APIs**: route `params` is a `Promise` and must be awaited.
- **Content lives in data, not JSX.** Copy, experience, skills, gallery images and social links
  live in `src/resources/content.tsx`. Routes are toggled in `once-ui.config.ts` (`routes`,
  `protectedRoutes`). Don't rewrite the owner's personal copy unless asked.
- **New case study**: add `src/app/work/projects/<slug>.mdx` with frontmatter `title`,
  `publishedAt` (YYYY-MM-DD), `summary`, `image`, and optionally `subtitle`, `tags`, `team`
  (`- name:` / `linkedIn:`), `link`. Put its images in `public/images/projects/<slug>/`. MDX can
  use the Once UI components registered in `src/components/mdx.tsx`.
- **Remote images** must be allowed in `next.config.mjs` → `images.remotePatterns`.
- **Formatting** (Biome): 2-space indent, double quotes, 100-column lines. Run `pnpm biome-write`
  before committing. `.lintstagedrc.js` runs `biome check --write` on staged files.
- **Commits** use a conventional type, then a capitalised past-tense sentence ending in a
  period, e.g. `feat: Added new skills.`, `fix: Fixed nested div inside p.` Types in use:
  `feat`, `fix`, `style`, `refactor`, `perf`, `chore`, `build`, `ally` (accessibility).

## Once UI version

The installed version is **`@once-ui-system/core` 1.7.x**. Use the 1.x component and prop API.
Upstream docs and examples may show 2.x or 3.x names that don't exist here. To upgrade Once UI,
follow [MIGRATING.md](MIGRATING.md) step by step. Docs: https://docs.once-ui.com.

## Environment and secrets

Secrets live in `.env.local` (gitignored). **Never commit, print or paste env values.**
The site still runs without these, but the contact form, protected pages and GitHub activity
stop working.

## Gotchas

- `public/images/gallery/**` is excluded from serverless output tracing
  (`outputFileTracingExcludes`). Reference gallery images only as static `/images/...` URLs.
- `src/utils/utils.ts` is `server-only` because it reads MDX from disk with `fs`. Don't import
  `getPosts` into client components.
- Theme attributes are applied before hydration by an inline script in `app/layout.tsx`. Style
  defaults come from `style`/`dataStyle` in `once-ui.config.ts`, so change them there.
