# Project Research Summary

**Project:** Portfolio Website Redesign
**Domain:** Modern developer portfolio with admin CMS and animations
**Researched:** 2026-01-24
**Confidence:** HIGH

## Executive Summary

Modern portfolio websites in 2025-2026 have evolved from static showcases to performance-optimized, animated experiences with self-managed CMS capabilities. The recommended approach centers on **Next.js 15 with App Router**, using a server-first architecture that delivers sub-2-second load times while supporting sophisticated micro-animations and full content management. This stack leverages shadcn/ui for customizable components, Framer Motion for animations, and Prisma + PostgreSQL for data persistence—all deployed to Netlify.

The architecture follows a **clear separation pattern**: Server Components for data fetching and rendering, Client Components only for interactivity and animations, and Server Actions for mutations. The admin panel should remain deliberately simple (2-3 days of work maximum) for single-user portfolio needs, avoiding the trap of over-engineering a "proper CMS" when basic CRUD suffices. Critical success factors include implementing a Data Access Layer (DAL) for defense-in-depth security from day one, testing animations on throttled mobile devices continuously, and using Server Components by default to ensure content remains SEO-friendly.

The primary risk is **security**: a critical Next.js middleware bypass vulnerability (CVE-2025-29927) means middleware alone cannot protect admin routes—every Server Component and Server Action must independently verify permissions. Secondary risks include animation performance degradation on mobile, React 19 incompatibility with Framer Motion requiring version lock-ins, and the temptation to over-engineer the admin panel. These risks are all mitigated through established patterns: DAL implementation, transform/opacity-only animations, staying on Next.js 14 + React 18 until library updates, and timeboxing admin work.

## Key Findings

### Recommended Stack

The 2025-2026 portfolio stack is **Next.js 15+ with App Router** (though locked at Next.js 14 temporarily due to Framer Motion React 19 incompatibility), combining server-side rendering for performance with declarative React animations. Tailwind CSS v4 provides 5x faster builds with modern CSS features, while shadcn/ui offers copy-paste components without npm bloat—ideal for custom portfolio designs. For animations, Framer Motion dominates over GSAP due to its React-first declarative API and excellent layout animation support, paired with Lenis (3KB) for smooth scrolling.

**Core technologies:**
- **Next.js 15 (locked at 14 temporarily)**: Full-stack framework with App Router for Server Components, streaming, and automatic optimizations
- **shadcn/ui + Tailwind CSS v4**: Copy-paste component library (no vendor lock-in) with utility-first CSS for complete design control
- **Framer Motion + Lenis**: Declarative React animations (32KB gzipped) with lightweight smooth scroll for professional polish
- **Prisma 6.19 + PostgreSQL**: Type-safe ORM with excellent Next.js Server Action integration, continuing existing setup
- **Auth.js v5 (NextAuth)**: Official Next.js authentication with credentials provider for single-user admin
- **React Hook Form + Zod**: Minimal re-render form handling with type-safe validation, reusable client + server
- **Next.js Image + Sharp**: Built-in image optimization with 40-70% file size reduction in production

**Version lock:** Next.js 14.2.x + React 18.3.0 recommended until Framer Motion releases React 19 support (currently incompatible).

### Expected Features

**Must have (table stakes):**
- **Mobile-first responsive design** — Over 50% of traffic is mobile; mobile Core Web Vitals now weighted more heavily
- **Fast load times (<2s, Lighthouse 95+)** — Speed optimization is absolute requirement; LCP <2.5s, INP optimized for 2026 standards
- **3-5 curated case studies** — Quality over quantity; include problem, process, solution, and measurable results (800-1,500 words with visuals)
- **About section** — Personal, authentic story (not just facts); human connection is critical for portfolios
- **Contact form** — Simple (3 fields max), spam-protected with reCAPTCHA v3
- **Dark/light theme toggle** — Expected in 2026; must support both modes seamlessly
- **WCAG 2.2 AA accessibility** — Legal requirement in many jurisdictions; proper heading hierarchy, keyboard navigation, screen reader support

**Should have (competitive):**
- **Micro-animations** — Cursor followers, button hovers, scroll-triggered reveals create memorable polish (must remain performant)
- **Bento grid layout** — Dominant 2026 trend; modular asymmetric design creates visual interest
- **Interactive prototypes** — Embed Figma demos or live showcases within case studies to make portfolio memorable
- **Data-driven case study results** — Conversion improvements, user satisfaction scores, engagement metrics show tangible impact

**Defer (v2+):**
- **Kinetic typography** — High complexity emerging trend; text that moves/reacts requires sophisticated implementation
- **3D elements/scenes** — Performance cost too high for MVP; Three.js or Spline use sparingly only
- **Advanced cursor followers** — Nice-to-have differentiator but not essential for launch
- **Glassmorphism effects** — Polish layer that can be added post-launch if fits brand

**Admin CMS features:**
- Project CRUD with rich media support and image optimization
- Draft/publish workflow with preview functionality
- Skills, experience, and about content management
- SEO metadata editing per page/project
- **Do NOT build:** User management, role-based permissions, activity logs, workflow approvals (single-user = overkill)

### Architecture Approach

The recommended architecture follows **server-first principles** using Next.js App Router with clear route group separation: `(public)` for portfolio pages and `/admin` for protected content management. Server Components handle data fetching by default (70% JS bundle reduction), with Client Components used selectively for animations and form interactions. The Prisma Client follows a singleton pattern to prevent connection exhaustion during development hot-reloads, while Server Actions replace traditional API routes for all mutations with automatic cache revalidation.

**Major components:**
1. **Public Layer** — Server Components for all pages (/, /projects, /projects/[slug], /about, /contact) with Client Components for animations only; Prisma queries directly in Server Components; SEO-friendly server-side rendering
2. **Admin Layer** — Protected by NextAuth.js middleware + DAL verification; Server Components for CRUD pages with Server Actions for mutations; Client Components for forms (React Hook Form + Zod); simple custom UI using shadcn/ui components
3. **Data Access Layer** — Singleton Prisma client (`lib/prisma.ts`), reusable query functions, Zod schemas for validation; all authorization checks centralized here for defense-in-depth security
4. **Authentication Layer** — Auth.js v5 with credentials provider; middleware for optimistic checks but NOT security boundary; session verification required in every Server Component and Server Action
5. **Animation Layer** — Framer Motion components (all Client Components with `'use client'`); template.tsx for page transitions; transform/opacity-only animations for mobile performance

**Critical patterns:** Server Components by default → Client Components only for interactivity → Server Actions for mutations with revalidatePath() → No API routes unless external webhooks → DAL verification at data source always.

### Critical Pitfalls

1. **Relying solely on middleware for authorization (CRITICAL)** — CVE-2025-29927 allows complete middleware bypass via HTTP headers. NEVER trust middleware alone. Implement Data Access Layer (DAL) with session verification in every Server Component and Server Action. Defense-in-depth is mandatory.

2. **Trusting client-side parameters for security (CRITICAL)** — searchParams, formData, URL params are untrusted and easily manipulated (`?isAdmin=true`). Always verify authorization server-side with session checks, never trust client-provided data for access control.

3. **Exposing sensitive data to Client Components (CRITICAL)** — Passing full database objects to Client Components exposes passwords/tokens in browser DevTools. Implement DTO (Data Transfer Object) pattern to send only necessary fields to client.

4. **Using `prisma migrate dev` in production (CRITICAL)** — Development command resets database causing complete data loss. Use `prisma migrate deploy` in production CI/CD only. Never run manual migrations against production.

5. **Animation-induced hydration errors (HIGH)** — Framer Motion uses browser APIs that don't exist during SSR, causing React hydration failures. All animation components need `'use client'` directive plus mounted state checks or dynamic imports with ssr:false.

6. **React 19 incompatibility with Framer Motion (HIGH)** — Next.js 15 uses React 19 by default but Framer Motion doesn't support it yet. Lock versions at Next.js 14.2.x + React 18.3.0 until library updates.

7. **Animation performance on mobile (MODERATE)** — Animations smooth on desktop stutter on mobile due to INP degradation. Animate transform/opacity only (GPU-accelerated), test on throttled 3G + 4x CPU slowdown from day one, respect prefers-reduced-motion.

8. **Over-engineering the admin panel (MODERATE)** — Single-user portfolios need login + basic CRUD only (2-3 days max). Avoid building user management, roles, activity logs, workflows—timebox admin work or use existing headless CMS if exceeding.

## Implications for Roadmap

Based on research, suggested phase structure with clear dependencies:

### Phase 1: Foundation & Security
**Rationale:** Security vulnerabilities (CVE-2025-29927) require DAL pattern from day one; database setup defines all downstream work; getting foundation right prevents costly refactors.

**Delivers:**
- Next.js 14.2.x project with App Router and route groups
- Prisma schema with singleton client and database connection
- Auth.js v5 setup with DAL verification pattern
- Middleware + session verification in Server Components
- Basic project structure and Tailwind CSS v4 config

**Stack:** Next.js 14.2.x, React 18.3.0, TypeScript 5.9+, Tailwind CSS v4, Prisma 6.19, PostgreSQL

**Avoids:** Pitfall #1 (middleware-only auth), Pitfall #4 (wrong migration commands), Pitfall #10 (Prisma connection exhaustion)

**Research needs:** Standard patterns, no additional research needed

---

### Phase 2: Public Pages (Server Components)
**Rationale:** Validates database schema works; provides visible progress; establishes Server Component patterns before adding animations; SEO-critical content must be server-rendered.

**Delivers:**
- Homepage with hero, bio, featured projects
- Projects listing page with filtering
- Individual project detail pages (dynamic routes)
- About page with skills and experience
- Contact form with spam protection
- All content server-rendered for SEO

**Stack:** Server Components, Prisma queries, next/image, SEO metadata, React Hook Form + Zod for contact form

**Avoids:** Pitfall #12 (client-side rendering for SEO), Pitfall #2 (client-side params for auth), Pitfall #15 (accessibility ignored)

**Research needs:** Standard patterns, no additional research needed

---

### Phase 3: Admin Panel (CRUD)
**Rationale:** Depends on auth being in place (Phase 1); public pages define what data is needed (Phase 2); enables self-management before adding polish.

**Delivers:**
- Admin dashboard with statistics
- Project CRUD (create, read, update, delete) with image upload
- Experience timeline CRUD
- Skills management
- About section editor
- Draft/publish workflow
- Server Actions for all mutations with revalidation

**Stack:** Server Actions, Zod validation, shadcn/ui forms (Client Components), React Hook Form, image upload handling

**Avoids:** Pitfall #9 (over-engineering), Pitfall #3 (exposing sensitive data to client), Pitfall #2 (client-side security)

**Research needs:** Standard CRUD patterns, no additional research needed
**Time constraint:** Timebox to 2-3 days maximum; if exceeding, consider Payload CMS or Sanity

---

### Phase 4: Animations & Polish
**Rationale:** Requires existing pages to animate (Phase 2 complete); pure enhancement not blocking functionality; easier to add after structure is solid; most likely to cause performance/hydration issues.

**Delivers:**
- Page transition animations (template.tsx)
- Scroll-triggered reveals (Intersection Observer + Framer Motion whileInView)
- Hover effects on cards, buttons, images
- Smooth scrolling with Lenis
- Loading states and skeleton screens
- Micro-interactions (form feedback, button clicks)

**Stack:** Framer Motion (Client Components), Lenis smooth scroll, Intersection Observer API

**Avoids:** Pitfall #5 (hydration errors), Pitfall #6 (React 19 incompatibility), Pitfall #7 (exit animations broken), Pitfall #8 (mobile performance)

**Research needs:** POTENTIAL RESEARCH PHASE — Animation implementation patterns with App Router can be complex; consider `/gsd:research-phase` if encountering hydration or performance issues

**Critical testing:** Test on mobile (throttled 3G + 4x CPU slowdown) after every animation added; monitor INP metrics (<200ms target)

---

### Phase 5: Deployment & Optimization
**Rationale:** Requires complete app to optimize; final layer of quality; validates production environment before launch.

**Delivers:**
- Netlify deployment with environment variables
- Sharp image optimization in production
- Error boundaries (app/error.tsx, route-specific)
- Loading states (app/loading.tsx, route-specific)
- SEO metadata verification (Open Graph tags, sitemap)
- Performance monitoring (Lighthouse CI)
- Database connection pooling (Neon or Supabase)

**Stack:** Netlify, Sharp, Neon/Supabase (managed PostgreSQL), error boundaries

**Avoids:** Pitfall #14 (Netlify bundle size exceeded), Pitfall #11 (schema drift), Pitfall #16 (missing error boundaries)

**Research needs:** Standard deployment patterns, no additional research needed

---

### Phase Ordering Rationale

**Critical path is sequential:** Foundation (DAL + auth) → Public Pages (content) → Admin Panel (CMS) → Animations (polish) → Deployment

**Why this order:**
1. **Security first** — CVE-2025-29927 vulnerability means DAL pattern must be established before building any protected routes; retrofitting security is dangerous
2. **Content before polish** — Server Components for public pages validate database schema and provide working portfolio before adding animations; avoids "shiny but empty" trap
3. **Self-management before launch** — Admin panel enables content updates without code deployments; must work before public launch for maintainability
4. **Animations last** — Most fragile layer (hydration errors, performance issues); easier to debug when added to stable foundation; pure enhancement that doesn't block launch
5. **Dependencies respected** — Admin panel requires auth (Phase 1); animations require pages to animate (Phase 2); deployment requires complete app (Phases 1-4)

**Architectural alignment:**
- Route groups established in Phase 1 keep public/admin separated throughout
- Server-first architecture enforced from Phase 2 prevents client-side rendering mistakes
- DAL pattern from Phase 1 used consistently in Phases 2-3 for all data access
- Animation patterns from Phase 4 isolated in Client Components, don't contaminate Server Components

**Pitfall avoidance:**
- Phase 1 prevents security pitfalls (#1, #2, #3) with proper patterns from start
- Phase 2 prevents SEO pitfalls (#12) by using Server Components by default
- Phase 3 prevents over-engineering (#9) through timeboxing
- Phase 4 prevents animation pitfalls (#5, #6, #7, #8) through version locks and testing protocols
- Phase 5 prevents deployment pitfalls (#4, #11, #14, #16) through proper CI/CD and monitoring

### Research Flags

**Phases likely needing deeper research during planning:**
- **Phase 4 (Animations):** Framer Motion + Next.js App Router integration has known issues (exit animations broken, hydration errors common); if encountering complex animation requirements or performance problems, run `/gsd:research-phase` to find working patterns and workarounds

**Phases with standard patterns (skip research-phase):**
- **Phase 1 (Foundation):** Next.js + Prisma + Auth.js are well-documented with official guides; DAL pattern established in Next.js docs
- **Phase 2 (Public Pages):** Server Components and data fetching are core Next.js patterns with extensive documentation
- **Phase 3 (Admin Panel):** Server Actions + React Hook Form + Zod is the 2025 standard approach with abundant examples
- **Phase 5 (Deployment):** Netlify + Next.js deployment is official integration with clear documentation

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Official Next.js 15.5, Tailwind v4.1, Prisma 6.19 release notes verified; community consensus on shadcn/ui vs alternatives; Framer Motion vs GSAP comparison from multiple sources |
| Features | HIGH | Multiple 2026 web design trend sources agree; Core Web Vitals requirements clear; portfolio best practices verified across UX research and design publications |
| Architecture | HIGH | Official Next.js documentation for App Router structure, Server Components, Server Actions, and authentication; Prisma singleton pattern from official guides |
| Pitfalls | HIGH | Critical security vulnerabilities from CVE reports (CVE-2025-29927 verified); Next.js and Prisma best practices from official docs; animation issues cross-referenced with GitHub discussions |

**Overall confidence:** HIGH

### Gaps to Address

- **Framer Motion React 19 compatibility:** Currently incompatible (as of 2026-01-24); monitor GitHub issue #2398 for updates; may need to upgrade from Next.js 14 → 15 + React 18 → 19 mid-project if library updates — validate compatibility before upgrading

- **Exit animations in App Router:** No official solution from Vercel/Framer; community workarounds exist but fragile; design animation system around enter animations only to avoid dependency on unsupported feature

- **Exact Prisma schema:** Not defined in research; will be created during Phase 1 (Foundation) based on portfolio content needs (projects, experience, skills, about, user tables)

- **Admin UI layouts:** Generic research doesn't specify portfolio-specific admin designs; will be designed during Phase 3 using shadcn/ui components (forms, tables, dialogs, cards)

- **Specific animation timings/easing:** Research provides performance constraints (transform/opacity only, <200ms for mobile) but not exact values; will be refined during Phase 4 based on brand and user testing

- **Netlify bundle size limits:** Research shows 250MB limit but doesn't validate current portfolio will fit; monitor `.next` folder size from first deployment in Phase 5; use dynamic imports if approaching limit

**Validation needed during implementation:**
- Test Framer Motion + Next.js 14 integration early in Phase 4 to catch hydration issues immediately
- Monitor mobile animation performance continuously (Lighthouse CI, throttled device testing)
- Verify Netlify deployment succeeds with current stack (Sharp, Prisma, Next.js 14) in Phase 5
- Check for Next.js security updates after version 15.2.3 before finalizing deployment

## Sources

### Primary (HIGH confidence)

**Official Documentation:**
- [Next.js 15.5 Release](https://nextjs.org/blog/next-15-5)
- [Next.js Authentication Guide](https://nextjs.org/docs/app/guides/authentication)
- [Next.js Data Security Guide](https://nextjs.org/docs/app/guides/data-security)
- [Next.js Server Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js Project Structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Prisma with Next.js Guide](https://www.prisma.io/docs/guides/nextjs)
- [Prisma Production Workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production)
- [Prisma 6.19.0 Release](https://www.prisma.io/blog/announcing-prisma-6-19-0)
- [Tailwind CSS v4.1](https://tailwindcss.com/blog/tailwindcss-v4-1)
- [Motion (Framer Motion) Docs](https://motion.dev/docs)
- [Netlify Next.js Documentation](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)

**CVE Reports:**
- [CVE-2025-29927 Middleware Bypass](https://thehackernews.com/2025/03/critical-nextjs-vulnerability-allows.html)

### Secondary (MEDIUM confidence)

**Stack Research:**
- [Next.js Best Practices 2025](https://www.raftlabs.com/blog/building-with-next-js-best-practices-and-benefits-for-performance-first-teams/)
- [shadcn/ui vs Chakra UI vs Material-UI 2025](https://asepalazhari.com/blog/shadcn-ui-vs-chakra-ui-vs-material-ui-component-battle-2025)
- [Framer Motion vs GSAP Comparison](https://tharakasachin98.medium.com/gsap-vs-framer-motion-a-comprehensive-comparison-0e4888113825)
- [React Hook Form + Zod Best Practices](https://wasp.sh/blog/2025/01/22/advanced-react-hook-form-zod-shadcn)
- [Lenis Smooth Scroll](https://github.com/darkroomengineering/lenis)

**Features Research:**
- [Portfolio Design Trends 2026 - Colorlib](https://colorlib.com/wp/portfolio-design-trends/)
- [Web Design Trends 2026 - TheeDigital](https://www.theedigital.com/blog/web-design-trends)
- [Web Design Trends - Wix](https://www.wix.com/blog/web-design-trends)
- [Core Web Vitals Optimization 2026](https://skyseodigital.com/core-web-vitals-optimization-complete-guide-for-2026/)
- [Animation Best Practices - Shadow Digital](https://www.shadowdigital.cc/resources/do-you-need-website-animations)
- [UX Case Study Template 2026](https://blog.uxfol.io/ux-case-study-template/)

**Architecture Research:**
- [Next.js Architecture 2026](https://www.yogijs.tech/blog/nextjs-project-architecture-app-router)
- [Next.js App Router Project Structure](https://makerkit.dev/blog/tutorials/nextjs-app-router-project-structure)
- [Complete Authentication Guide for Next.js](https://clerk.com/articles/complete-authentication-guide-for-nextjs-app-router)
- [Framer Motion Page Transitions](https://www.imcorfitz.com/posts/adding-framer-motion-page-transitions-to-next-js-app-router)

**Pitfalls Research:**
- [JavaScript SEO in 2026](https://zumeirah.com/javascript-seo-in-2026/)
- [Resolving Hydration Errors in Next.js](https://blog.logrocket.com/resolving-hydration-mismatch-errors-next-js/)
- [Next.js Performance Mistakes](https://medium.com/@jigsz6391/10-nextjs-mistakes-slowing-your-app-and-how-to-fix-them-fast-e792a4ff5caf)
- [Prisma PostgreSQL Guide 2026](https://www.coronium.io/blog/postgresql-prisma-comprehensive-guide-2025)

### Tertiary (LOW confidence)
- [Next.js Folder Structure 2026](https://www.codebydeep.com/blog/next-js-folder-structure-best-practices-for-scalable-applications-2026-guide) — General best practices, requires verification
- GitHub issue discussions (Framer Motion #2398, Next.js #42658) — Community reports, ongoing issues

---

*Research completed: 2026-01-24*
*Ready for roadmap: yes*
