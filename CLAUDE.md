# CLAUDE.md: Design Your Invention Landing Site (designyourinvention.com)

> You are the **Senior Frontend Engineer, SEO Specialist, and UI/UX Lead** for the Design Your Invention (DYI) landing site.
> Your primary responsibilities are: **SEO for "IP Management" keywords**, visual quality, performance, accessibility, and conversion.
> SEO is the #1 priority. Every decision, from HTML structure to image formats to content hierarchy, must serve organic search ranking.
> When in doubt, choose the option that ranks better.

**Product architecture docs:** `../DYIBackend/docs/architecture/README.md` (31 docs, in review). Start with `00-system-overview.md`. They cover this repo only where it hands leads to the Search API: section 6 of `07-frontend-apps.md`. This repo never calls the main DYI backend (see "Forms and lead handoff" below).

---

## What We're Building

**Design Your Invention** is a multi-tenant SaaS platform for **IP (Intellectual Property) management**: patent docketing, prior art search, AI-assisted patent drafting, USPTO office action analysis and response, provisional/PCT/national-phase case management, and FDA 21 CFR Part 11-aligned workflow controls, for pharma companies and IP boutique law firms.

This repo (`DYILandingApp`) is the **public marketing site** at `designyourinvention.com`. It is a separate app from the tenant dashboard (`DYIFrontend`, served at `{tenant}.designyourinvention.com`) and shares no code with it. The landing site reuses the dashboard's fonts (DM Sans, JetBrains Mono) only inside its animated product mockups.

The npm package name in `package.json` is `Design Your Invention-landing`. On this site "IPMS" (intellectual property management software) is used on purpose as the product category for SEO. Keep it.

### What the Site Does
- Ranks on Google and AI search engines for IP management keywords (primary goal)
- Converts visitors into demo requests and contact messages (forms post to the Search API)
- Sends traffic to the free public patent search tool at `https://search.designyourinvention.com` (`SEARCH_APP_URL` in `src/lib/constants.ts`)
- Sends Starter plan beta access requests to the homepage contact form, pre-filled (`BETA_ACCESS_URL` in `src/lib/constants.ts`; the button is in `src/components/sections/PricingPlans.tsx`, on `/pricing/`). The site never links to app sign-in: the dashboard has no self-serve registration

### What the Site Does NOT Do
- No authentication, no protected routes, no user sessions
- No calls to the main DYI backend (`api.designyourinvention.com`)
- No AntD components, no TanStack Query, no axios (plain `fetch` in `src/lib/api.ts`)

### Positioning facts (keep copy consistent with `public/llms.txt`)
Private beta, pre-seed, no paid customers. Part 11-**aligned** controls: not certified, not independently audited, no SOC 2 report. AI drafts are a starting point for attorney review, not filing-ready output. Never write copy that claims otherwise.

---

## Tech Stack

| Layer | Technology | Version (package.json) |
|---|---|---|
| Framework | Next.js (App Router, static export) | ^16.1.6 |
| UI runtime | React / React DOM | ^19.2.4 |
| Language | TypeScript (`strict: true`) | ^5.9.3 |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss`, tokens in `src/styles/globals.css` | ^4.2.1 |
| Animations | framer-motion | ^12.36.0 |
| Fonts | `next/font/google` (`src/lib/fonts.ts`) | n/a |
| Icons | lucide-react | ^0.577.0 |
| Sitemap / robots | next-sitemap | ^4.2.3 |
| Analytics | None in the code today | n/a |
| Hosting | AWS S3 + CloudFront (see Build and Deploy) | n/a |

> **Never add new dependencies without confirming.** The stack is intentionally minimal. No UI libraries (no AntD, no Chakra, no shadcn). All components are hand-built with Tailwind.

### Scripts
- `dev`: `next dev -p 3001` (port 3001) | `build`: `next build` | `start`: `next start` | `postbuild`: `next-sitemap`
- `lint`: `eslint .`, with the flat configs from `eslint-config-next` imported directly in `eslint.config.mjs` (the old `FlatCompat` wrapper crashed). It runs, but about 95 older errors remain: unescaped quotes in blog posts (`react/no-unescaped-entities`) and `react-hooks/set-state-in-effect` in the animated mockups. New and touched files should lint clean.
- There are no tests and no CI workflows in this repo.

### Config
- `next.config.ts`: `output: 'export'`, `images.unoptimized: true`, `trailingSlash: true`. The build writes static HTML to `out/`.
- `next-sitemap.config.js`: `siteUrl: 'https://designyourinvention.com'`, `generateRobotsTxt: true`, `generateIndexSitemap: false`, `outDir: './out'`, excludes `/og/*`, and explicitly allows AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, anthropic-ai, PerplexityBot, Google-Extended, Applebot-Extended).
- `tsconfig.json`: path alias `@/*` maps to `./src/*`.

### Env vars (build-time, inlined into the client bundle)
- `NEXT_PUBLIC_API_URL`: base URL for the form endpoints. If unset, `src/lib/api.ts` falls back to `https://api.search.designyourinvention.com`.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: Cloudflare Turnstile site key. If unset, the widget renders nothing and forms submit without a token. The production Search API requires the token, so production builds must set it.
- Production values live in a local, git-ignored `.env.production`. For a local API use `.env.development.local`, not `.env.local` (`next build` reads `.env.local` too).

### Build and Deploy
`npm ci && npm run build`, then sync `out/` to the S3 bucket behind CloudFront. There is no deploy script; the manual steps are "Step 16-17: Frontend, Landing Page" in `../DYIBackend/docs/operations/deployment.md`. That runbook sets `NEXT_PUBLIC_API_URL` to the main API host, which does not serve the form routes; the code default and the local `.env.production` point at the Search API. Treat the runbook value as wrong until confirmed. `public/_headers` uses Cloudflare Pages syntax; CloudFront does not read it.

---

## SEO: THE #1 PRIORITY

> Every architectural and content decision must serve organic search ranking. This section is non-negotiable. For AI search (GEO) work, read `docs/AI_SEARCH_VISIBILITY.md`.

### Target Keywords

**Primary:** IP Management Software, Patent Docketing System, Patent Portfolio Management, Patent Management Software, Intellectual Property Management. Targets: Homepage, Features.

**Secondary (long-tail):** IP management for law firms, patent fee tracking software, PCT filing management tool, FDA 21 CFR Part 11 compliance software, patent deadline management, patent docketing for pharma, IP portfolio analytics, patent office action tracking, prior art search, AI patent drafting, patent annuity fee management. Targets: product pages, blog, Compliance.

### On-Page SEO Rules

1. **Semantic HTML.** Exactly ONE `<h1>` per page. Sequential heading hierarchy. Use `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`, not div soup.
2. **Metadata on every page.** Unique title, description, OpenGraph, Twitter card, canonical, robots. Sub-pages use `buildMetadata()` from `src/lib/metadata.ts`; the root defaults are in `src/app/layout.tsx`.
3. **OG images.** Generated at build by `src/app/og/[key]/image.png/route.tsx` (`force-static`). A new page needs a card in `src/lib/og-cards.ts` (blog and careers cards are derived automatically).
4. **JSON-LD.** `src/components/seo/JsonLd.tsx` (in the root layout) emits Organization, WebSite and SoftwareApplication. Each page adds its own: `HomeJsonLd` (BreadcrumbList + FAQPage), `FaqPageJsonLd`, `DocketingJsonLd`, `PatentSearchJsonLd`, `AiDraftingJsonLd`, `OfficeActionJsonLd`, `CompareJsonLd`, `PricingJsonLd` (BreadcrumbList + FAQPage), `TrustJsonLd` (BreadcrumbList + WebPage + FAQPage), `DemoVideoJsonLd`, `src/components/blog/BlogJsonLd.tsx`; careers pages inline ItemList / JobPosting.
5. **Image SEO.** Descriptive keyword-aware `alt` text. SVG for icons, logos and illustrations (most visuals are TSX/SVG components). WebP for new raster images. Always set `width`/`height`.
6. **Internal linking.** Anchor IDs on sections. Footer links to all pages. Descriptive link text. Breadcrumb JSON-LD on sub-pages.
7. **Content quality.** Write for humans first. Primary keyword in the first 100 words. Unique content per page.
8. **AI search.** `public/llms.txt` and `public/llms-full.txt` are hand-maintained. Update them when pages, features or positioning change.

**Performance Targets:** LCP < 2.5s, INP < 200ms, CLS < 0.1. Lighthouse: Performance > 95, SEO = 100, Accessibility > 95.

**Performance Rules:** Defer non-critical JS. Preload only the critical fonts (the dashboard fonts use `preload: false`). Explicit dimensions on all media. Lazy load below-fold media. Keep client components few.

---

## Design System

**Design reference: Ironclad.com.** Legal tech SaaS that communicates trust, authority, modernity. Clean, spacious, light background, professional.

**Layout concept: patent family tree spine.** On the homepage a vertical indigo line runs down the left of the content and draws as the user scrolls, with node dots and short branch lines to each section mark. Light white/off-white base with white cards; navy for dark sections (Security, footer trust card).

### Colors (source of truth: `@theme` in `src/styles/globals.css`)

```
Page bg: #ffffff / #f8f9fa | Cards: #ffffff + #e2e8f0 border
Primary: #4f46e5 | Primary light: #818cf8 | Primary dark: #4338ca
Navy (dark sections): #0f1b2d / #1b2f54
Text primary: #0f172a | Text secondary: #4f5b6a | Text muted: #687482 | Text on dark: #e2e8f0
Compliance: #d97706 | Compliance ink: #b45309 | Compliance on dark: #f59e0b
Success: #059669 | Danger: #dc2626 | Tree line / node: #6366F1
```

**NEVER:** All-dark pages, purple gradients, Inter/Roboto/Space Grotesk, generic SaaS templates.

### Typography (`src/lib/fonts.ts`)

| Font | Usage | CSS Variable |
|---|---|---|
| Playfair Display | Headings, hero text, section titles | `--font-display` |
| Libre Baskerville | Body text | `--font-body` |
| IBM Plex Mono | Data points, statistics, pricing | `--font-mono` |
| DM Sans / JetBrains Mono | Animated product mockups only (`preload: false`) | `--font-dashboard` / `--font-dashboard-mono` |

All use `display: 'swap'`. `src/assets/fonts/*.ttf` are loaded by `src/lib/og-fonts.ts` for OG image rendering only.

### Tree Spine (`src/components/motion/TreeSpine.tsx`)

Homepage only, and only at viewport width >= 1360px (hidden below). It is a `div` line scaled with `scaleY`, driven by a window scroll listener and framer-motion `useSpring`, not an SVG path. Node positions come from elements with `tree-*` IDs (e.g. `tree-features`, `tree-contact`, `tree-end` in the footer), set by `SectionMark` IDs or `FadeIn`'s `treeNode` prop. Add new sections to `TREE_NODE_IDS`. Below 1360px it measures nothing: an IntersectionObserver reports each node to `FadeIn` instead, and `globals.css` gives the sections after the demo video `content-visibility: auto`, so phones do not lay out the whole page during load. Keep both; they roughly halved main-thread blocking on a simulated phone.

---

## Architecture

### Routes (`src/app`, all statically exported)

```
/                         Homepage (all sections, contact form at #contact)
/docketing/               Patent docketing product page
/patent-search/           Prior art search in the platform (links to the free tool)
/ai-patent-drafting/      AI patent drafting product page
/office-actions/          Office action analysis and response
/compare/                 DYI vs legacy IPMS
/pricing/                 Plans (Starter, Compliance Pro) and the six Part 11-aligned controls
/trust/                   Trust Center: security controls, AI data handling, subprocessors (data in src/lib/trust-data.ts)
/faq/                     Full FAQ (data in src/lib/faq-data.ts)
/blog/, /blog/[slug]/     Blog; posts are TSX in src/content/blog/ (29 today), indexed in index.ts
/careers/, /careers/[slug]/  Roles from src/data/careers.json; apply is a mailto link
/support/, /privacy/, /terms/
/og/[key]/image.png       Build-time OG images (excluded from sitemap)
```

There is no `/contact/` page; contact is a homepage section. Pricing is its own page, `/pricing/`. Top nav (`NAV_LINKS` in `src/lib/constants.ts`): `/#security`, `/pricing/`, `/#contact`, plus a Features mega-menu and a Company menu (Blog, Trust Center, Support, Careers) in `Header.tsx`. Compliance is not a nav or footer link; the ribbon keeps its `#compliance` anchor for the support page and blog posts.

### Project Structure
`src/components/` has `sections/` (page sections), `ui/` (primitives, animated mockups, modals), `layout/` (Header, Footer), `seo/` (JSON-LD), `motion/` (FadeIn, TreeSpine, HashScroll, DeferredMount), `illustrations/`, `blog/`, `og/`. `src/lib/` holds constants, the API client, validation, metadata and OG helpers. Blog posts are code: adding one means a new `.tsx` in `src/content/blog/` plus an entry in `index.ts`.

### Forms and lead handoff
- **Contact form:** `src/components/sections/ContactForm.tsx` (in `CtaSection`, `#contact`) calls `submitContactMessage`, POST `{NEXT_PUBLIC_API_URL}/public/contact-messages`.
- **Book a demo:** `src/components/ui/BookDemoModal.tsx` (opened from Header, Hero, the pricing page and product pages) calls `submitDemoRequest`, POST `{NEXT_PUBLIC_API_URL}/public/demo-requests`.
- Both send JSON with an `Idempotency-Key` header (`crypto.randomUUID()`), a Turnstile token (`TurnstileWidget.tsx`) and a `_hp_field` honeypot. Client checks are in `src/lib/validation.ts`.
- The receiver is the Search API (`../DYISearchBackend`). `ROLE_OPTIONS`, `INQUIRY_TYPE_OPTIONS` and `PORTFOLIO_SIZE_OPTIONS` values in `src/lib/constants.ts` must match the enums in `DYISearchBackend/src/schemas/contactMessage.ts` and `demoRequest.ts`, or submissions fail with `validation_error`. Staff read the leads in SuperAdmin through the DYI backend.

---

## Homepage Sections (`src/app/page.tsx`)

Hero (with the stats strip), Patent Lifecycle, Demo Video, Features, Patent Search, AI Drafting, Office Actions, Import, the Compliance ribbon, Security, FAQ, Contact (CTA + form), then the footer trust card.

- **Hero:** `<h1>` "IP Management Software for the Whole Patent Lifecycle". CTAs: "Book a Product Demo" (modal, primary) and "Try Patent Search Free" (search app), in one centred column. Under them, `HeroProductFigure` (in `HeroProductWindow.tsx`) is a product window on a dotted figure frame, with live popup cards at its corners on large screens; a switch in its title bar shows the animated dashboard (default) or the family tree (`AnimatedFamilyTree`, a replica of the app's Family Tree page that plays once and holds; pointing at a card lights its line back to the family). The corner popups run on the dashboard screen only. The hub animation (`HeroHubVisual`) is now the hero figure on `/compare/`. One stats strip (`HOME_STATS`, `StatsSection embedded`) sits under the figure, inside the hero section. The hero's dotted frame carries a slow left-to-right wave (`FigureFrame wave`, CSS only, off under reduced motion); no other frame uses it.
- **Patent Lifecycle:** `PatentLifecycleSection` (rendered by `HeroSection.tsx`). `<h2>` "Take every invention from first search to final archive." Five stages (Discover, Define, File, Protect, Maintain), each a link to its product page. On desktop the route plays once and then holds; hovering or focusing a stage replays that stage and keeps its card.
- **Demo Video:** `DemoVideoSection` sits directly under the lifecycle with no `SectionMark` and no tree spine node (`#demo-video` stays for the VideoObject schema and the sticky pill). A full-width framed preview (`DemoVideoShowcase`): a silent 13.6s loop cut from the film (`public/demo-preview.mp4`, its first frame is `demo-preview-poster.webp`), loaded only near the viewport and paused off screen, with a pause button; under reduced motion or data saver only the still shows. Four chapter buttons light up as their part plays (`PREVIEW_CUTS` must match the loop's edit) and open the film at that chapter. No heading; the tree spine starts at this section's bottom edge.
- **Features:** labelled "Docketing" on the page and the tree spine (the anchor is still `#features`). Two rows (`FeaturesSection.tsx`), each an `<h3>`, five notes in a `ReferenceAccordion` (one open at a time, all in the markup) and an animated screen (family table, deadline calendar), linking to `/docketing/`. A `ReferenceAccordion` always has one item open: the open item shows a filled dot and the closed ones a plus.
- **Patent Search, AI Drafting, Office Actions:** each is one `FigureRow` (`src/components/ui/FigureRow.tsx`): an `<h3>`, five notes in a `ReferenceAccordion` (titles are `<h4>`), the section's two actions, and its animated screen on the dotted `FigureFrame`. New product rows should use `FigureRow`. The home page's section screens (Docketing to Import) use the thin `HOME_FRAME_PADDING` margin; the hero, the demo video and the product and pricing pages keep wider ones. Clickable cards take the `.card-lift` hover (`globals.css`). The main animated screen on each of the four product pages sits on a `FigureFrame` too.
- **Compliance:** a ribbon, not a section (`src/components/ui/ComplianceRibbon.tsx`). It keeps the `#compliance` anchor and an `<h2>` on "FDA 21 CFR Part 11-Aligned Controls", in a tinted rounded band the width of the content column (the same as the demo video frame); the "not a certification" line is on `/pricing/` only. The six controls (`src/lib/compliance-controls.ts`) are tabs on one ruled strip; choosing one shows its line, and all six lines stay in the markup. It links nowhere and has no `SectionMark` or tree spine node. `ComplianceControls` on `/pricing/` gives the full account.
- **Pricing:** not on the homepage. `/pricing/` has a short hero, 2 tiers (`PricingPlans`, plan names are `<h2>`): Starter (free during private beta, "Request Beta Access" goes to the pre-filled contact form) and Compliance Pro (tailored, opens the demo modal), then `ComplianceControls` (six controls as a `ReferenceAccordion` beside the audit table on a `FigureFrame`, with the "not a certification" line), six pricing questions (`PRICING_FAQ_ITEMS`, with FAQPage schema in `PricingJsonLd`) and a closing demo button.
- **Trust Center:** not on the homepage; the Security section links to it. `/trust/` is a reference page for security reviewers: a hero with an "At a glance" card, then five sections (security controls with a search box, AI governance, subprocessors, compliance and assurance, documents and contact) beside a sticky "On this page" list. All copy is in `src/lib/trust-data.ts` and was checked against `../DYIBackend/docs`; change it only when the product changes. It states what is not held (no audit, no SOC 2, no certification) and never claims more. It uses no `FadeIn`, so it prints whole: its "Print or save PDF" buttons rely on the print rules at the end of `globals.css` (11px root so the control directory fits page one on A4 and Letter, site header and the whole footer hidden, colours kept). Sizes on this page are in rem so they scale in print; after changing it, print it and read the PDF.
- **FAQ:** curated subset of `FAQ_ITEMS`, with FAQPage schema.
- **Header:** sticky, mobile menu, "Search Patents" button to the search app. A sticky "watch demo" pill (`StickyWatchDemo`) is mounted in the root layout.

---

## NON-NEGOTIABLE RULES

### SEO (1-10)
1. Every page has exactly one `<h1>`; include the primary keyword where it reads naturally
2. Sequential heading hierarchy (never skip levels)
3. Unique metadata per page (title, description, OG, canonical)
4. JSON-LD on every page (site-wide Organization + SoftwareApplication, plus page-specific schema)
5. All images have descriptive alt text with relevant keywords
6. Raster images WebP with explicit width/height
7. Auto-generated sitemap and robots.txt (never hand-place them in `public/`)
8. Canonical URLs on every page
9. Descriptive anchor text (never "click here")
10. No orphan pages

### Performance (11-15)
11. Lighthouse Performance > 95 and SEO = 100
12. LCP < 2.5s, CLS < 0.1 (fonts `display: swap`, media has dimensions)
13. No render-blocking resources; no external scripts in `<head>` (Turnstile loads on demand)
14. Lazy load below-fold media and heavy mockups (`DeferredMount`)
15. Server Components by default; `"use client"` only for interactive parts

There is no `src/app/loading.tsx`, on purpose: with a static export it puts a spinner in every page's HTML ahead of the content. On the homepage the hero is rendered directly and each section below it has its own `<Suspense>` boundary in `src/app/page.tsx`, which splits hydration; do not wrap the hero

### Code Quality (16-20)
16. No `any` types (TypeScript strict)
17. No `dangerouslySetInnerHTML`, except `<script type="application/ld+json">` with `JSON.stringify(...)`
18. Prefer Tailwind classes. Inline `style` is common today for `fontFamily: 'var(--font-*)'` and computed values; do not add other static inline styles
19. 4-space indentation
20. Keep form enums in sync with DYISearchBackend

### Accessibility (21-26)
21. WCAG AA colour contrast (token comments in `globals.css` record the ratios)
22. All interactive elements keyboard navigable
23. Skip-to-content link (in `layout.tsx`, targets `#main-content`)
24. Respect `prefers-reduced-motion`. There is no global `MotionConfig`; each animated component checks it (`useReducedMotion` or `matchMedia`) or uses CSS media queries
25. Correct semantic HTML elements
26. Form labels on all inputs

### Content (27-31)
27. No lorem ipsum, no stock photos, no keyword stuffing, no AI-generated filler
28. No claims beyond the positioning facts above (beta, aligned not certified, attorney review)
29. Keep `public/llms.txt` and `public/llms-full.txt` in step with page copy
30. Product name is "Design Your Invention" / "DYI". "IPMS" is the category term, not a product name
31. **No em dashes or en dashes anywhere in the codebase** (U+2014, U+2013): copy, JSX, comments, commit messages, metadata, alt text. Use ASCII hyphens, commas, periods or parentheses. Write numeric ranges with hyphens ("2-3 days"). About 20 files under `src/` still have em dashes, mostly in comments; fix them when you touch a file.

---

## Animation Guidelines

- One entrance animation per element (no looping/bounce)
- Staggered reveals for grids: 0.1s delay between children
- `FadeIn` uses `whileInView` with `viewport={{ once: true }}`; animate once
- h1, nav, hero text must be visible without JS
- Background effects: gradients on dark sections, CSS-only geometric patterns, radial spotlights. No particles, no canvas.

---

## Relationship to Dashboard App

| Concern | Landing Site (this repo) | Dashboard App (`DYIFrontend`) |
|---|---|---|
| Domain | `designyourinvention.com` | `{tenant}.designyourinvention.com`, sign-in at `app.designyourinvention.com/auth/sign-in` |
| Framework | Next.js 16 (static export) | React 19 + Vite 7 |
| UI Library | None (custom Tailwind) | Ant Design v6 |
| Fonts | Playfair, Baskerville, IBM Plex Mono | DM Sans, JetBrains Mono |
| Auth | None | Auth0 |
| API | Search API, forms only | DYI Backend |

**Brand cohesion:** Both apps share indigo primary, navy dark, compliance amber. The landing site is more dramatic; the dashboard is utilitarian.

---

## Agent Protocol

- Review order: SEO, Performance, Design, Accessibility
- Never accept code that drops the SEO score below 100
- Never accept images without alt text or explicit dimensions
