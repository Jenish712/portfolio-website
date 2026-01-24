# Technology Stack

**Project:** Portfolio Website Redesign
**Researched:** 2026-01-24
**Overall Confidence:** HIGH

## Executive Summary

The modern 2025-2026 portfolio website stack centers on Next.js 15+ with the App Router, combining server-side rendering for performance with rich client-side animations for engagement. The recommended stack leverages shadcn/ui for customizable components, Framer Motion for animations, and continues with Prisma + PostgreSQL for data persistence. This stack prioritizes developer experience, performance, and maintainability while supporting Netlify deployment.

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Next.js | 15.5+ | Full-stack React framework | Industry standard for modern web apps in 2025. App Router provides server components, streaming, and excellent DX. Built-in optimizations for images, fonts, and performance. Native API routes eliminate need for separate backend. | HIGH |
| React | 19.x | UI library | Required by Next.js 15. Server Components improve performance. | HIGH |
| TypeScript | 5.9+ | Type safety | Essential for scalability and maintainability. Excellent IDE support. Prevents runtime errors. Industry standard in 2025. | HIGH |

**Rationale:** Next.js 15.5 is stable (released August 2025), supports React 19, includes Turbopack for faster builds, and provides the full-stack capabilities needed for both public pages and admin panel. The App Router is the recommended approach for new projects in 2025, offering better performance through Server Components and streaming.

**Installation:**
```bash
npx create-next-app@latest portfolio-redesign --typescript --tailwind --app --src-dir
```

**Sources:**
- [Next.js 15.5 Release](https://nextjs.org/blog/next-15-5) (HIGH confidence - official docs)
- [Next.js Best Practices 2025](https://www.raftlabs.com/blog/building-with-next-js-best-practices-and-benefits-for-performance-first-teams/) (MEDIUM confidence - verified approach)

### Styling & UI Components

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Tailwind CSS | 4.1+ | Utility-first CSS | Industry standard. v4.1 is 5x faster builds, 100x faster incremental. Modern CSS features (cascade layers, @property). Zero config in Next.js. | HIGH |
| shadcn/ui | Latest | Component library | Copy-paste components (no npm bloat). Built on Radix UI (accessibility). Full customization. Tailwind-native. Perfect for custom portfolio design. | HIGH |
| Radix UI | Latest | Headless primitives | Powers shadcn/ui. Unstyled, accessible components. Industry-leading accessibility. | HIGH |

**Rationale:** shadcn/ui beats Material UI and Chakra UI for portfolios because:
- **vs Material UI:** No visual lock-in to Material Design. Smaller bundle (you copy only what you need). Better customization for unique portfolio designs.
- **vs Chakra UI:** More modern approach (2025 standard). Better Tailwind integration. No theme abstraction layer—direct CSS control.

The "copy-paste" model means you own the code. Perfect for portfolios where every pixel matters.

**Alternatives Considered:**

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| UI Library | shadcn/ui | Material UI | Too opinionated. Material Design doesn't fit modern portfolio aesthetics. Larger bundle size. |
| UI Library | shadcn/ui | Chakra UI | Theme abstraction adds complexity. shadcn/ui more lightweight and modern in 2025. |
| CSS | Tailwind CSS | CSS Modules | Tailwind is the 2025 standard. Better DX, faster builds with v4, excellent Next.js integration. |

**Installation:**
```bash
# Install Tailwind CSS v4
npm install tailwindcss@next @tailwindcss/postcss@next

# Initialize shadcn/ui
npx shadcn@latest init
```

**Sources:**
- [Tailwind CSS v4.1](https://tailwindcss.com/blog/tailwindcss-v4-1) (HIGH confidence - official release)
- [shadcn/ui vs Chakra UI vs Material-UI 2025](https://asepalazhari.com/blog/shadcn-ui-vs-chakra-ui-vs-material-ui-component-battle-2025) (MEDIUM confidence - verified comparison)
- [Why Developers Choose shadcn/ui](https://medium.com/@szainabshah806/why-i-choose-shadcn-ui-over-other-ui-libraries-in-2025-b64e3243d92c) (MEDIUM confidence - community consensus)

### Animation Libraries

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Framer Motion | 12.27+ | UI animations | Best React animation library. Declarative API. Page transitions, hover effects, layout animations. Excellent docs. 32KB gzipped (acceptable for rich portfolio). | HIGH |
| Lenis | 1.x | Smooth scroll | Lightweight (3KB). Buttery-smooth scrolling. Pairs with Framer Motion. Industry standard for modern portfolios. | HIGH |
| Intersection Observer API | Native | Scroll triggers | Native browser API. Zero bundle size. Trigger animations on scroll. Use with Framer Motion's `whileInView`. | HIGH |

**Rationale: Framer Motion over GSAP**

For a React-based portfolio with modern UI animations:

**Choose Framer Motion when:**
- React-first development (your case)
- UI-focused animations (page transitions, hover effects, micro-interactions)
- Declarative, component-based approach preferred
- Layout animations needed (Framer Motion excels here)

**Choose GSAP when:**
- Complex timeline-based sequences
- SVG morphing and advanced path animations
- Framework-agnostic codebase
- Need absolute control over timing/easing

**For this portfolio:** Framer Motion is the clear winner. It's React-native, uses declarative syntax that fits Next.js patterns, and handles common portfolio animations (page transitions, scroll reveals, hover states) beautifully. GSAP's power is overkill unless you need complex timelines.

**Lenis for Smooth Scroll:** Lenis (3KB) provides professional smooth scrolling without the overhead of GSAP ScrollSmoother. Pairs perfectly with Framer Motion or native Intersection Observer.

**Alternatives Considered:**

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Animations | Framer Motion | GSAP | GSAP is imperative (less React-y). Overkill for UI animations. Better for complex timelines and SVG work. Framer Motion is React-first standard. |
| Smooth Scroll | Lenis | Locomotive Scroll | Locomotive deprecated. Lenis is the modern replacement, lighter and better maintained. |
| Scroll Triggers | Intersection Observer + Framer Motion | GSAP ScrollTrigger | Native API = zero bundle size. Framer Motion's `whileInView` is simpler for React. ScrollTrigger is overkill unless complex scroll timelines needed. |

**Installation:**
```bash
# Framer Motion (now rebranded as "Motion")
npm install motion

# Lenis smooth scroll
npm install lenis

# Intersection Observer is native—no install needed
```

**Sources:**
- [Framer Motion vs GSAP 2025](https://tharakasachin98.medium.com/gsap-vs-framer-motion-a-comprehensive-comparison-0e4888113825) (MEDIUM confidence - verified comparison)
- [Motion (Framer Motion) Latest](https://motion.dev/docs) (HIGH confidence - official docs)
- [Lenis Smooth Scroll](https://github.com/darkroomengineering/lenis) (HIGH confidence - official repo)
- [Smooth Scroll Libraries Comparison](https://www.borndigital.be/blog/our-smooth-scrolling-libraries) (MEDIUM confidence - verified comparison)

### Database & ORM

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| PostgreSQL | 15+ | Relational database | Existing choice. Robust, widely supported. Excellent for structured portfolio data. | HIGH |
| Prisma | 6.19+ | ORM | Continue existing setup. Type-safe queries. Excellent DX. Schema migrations. Perfect for Next.js Server Actions. | HIGH |

**Rationale:** Keep PostgreSQL + Prisma. Already working, proven, and no migration risk. Prisma 6.19 (November 2025) brings performance improvements and better pooling. Integrates perfectly with Next.js Server Actions.

**Note:** Prisma 7 is in development but Prisma 6.19 is stable for production.

**Installation:**
```bash
npm install prisma @prisma/client
npx prisma init
```

**Sources:**
- [Prisma 6.19.0 Release](https://www.prisma.io/blog/announcing-prisma-6-19-0) (HIGH confidence - official release)

### Authentication & Session Management

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Auth.js (NextAuth v5) | 5.0 beta | Authentication | Official Next.js recommendation. Supports credentials auth. Session management. Simple for single-user admin. Works with App Router. | MEDIUM |
| bcrypt | 5.x | Password hashing | Industry standard for secure password storage. | HIGH |

**Rationale:** Auth.js v5 (formerly NextAuth.js) is the standard authentication library for Next.js in 2025. While technically still in beta, it's stable and widely used with Next.js 15. For a single-user admin, credentials provider is sufficient—no need for OAuth complexity.

**Alternatives Considered:**

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Auth | Auth.js v5 | Clerk | Overkill for single-user. Adds external dependency. Auth.js keeps auth in your control. |
| Auth | Auth.js v5 | Custom JWT | Reinventing the wheel. Auth.js provides battle-tested session management. |

**Installation:**
```bash
npm install next-auth@beta bcrypt
npm install -D @types/bcrypt
```

**Sources:**
- [Auth.js Next.js 15 Integration](https://medium.com/front-end-weekly/setting-up-authentication-in-next-js-15-using-nextauth-js-v5-264f54d5471f) (MEDIUM confidence - recent tutorial)
- [NextAuth v5 Migration](https://authjs.dev/getting-started/migrating-to-v5) (HIGH confidence - official docs)

### Form Handling & Validation

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| React Hook Form | 7.x | Form state management | Lightweight, performant. Excellent DX. Industry standard for React forms. Minimal re-renders. | HIGH |
| Zod | 3.x | Schema validation | Type-safe validation. TypeScript-first. Pairs perfectly with React Hook Form. Reusable schemas for client + server. | HIGH |
| Next.js Server Actions | Native | Server-side mutations | Native Next.js feature. No API routes needed. Form submissions with progressive enhancement. | HIGH |

**Rationale:** The modern 2025 approach combines:
1. **React Hook Form** for client-side form state (minimal re-renders, great DX)
2. **Zod** for validation schemas (type-safe, reusable client + server)
3. **Server Actions** for submissions (no API routes, automatic revalidation)

This stack is the 2025 best practice for Next.js forms.

**Installation:**
```bash
npm install react-hook-form zod @hookform/resolvers
```

**Sources:**
- [React Hook Form + Zod 2025 Best Practices](https://wasp.sh/blog/2025/01/22/advanced-react-hook-form-zod-shadcn) (HIGH confidence - recent guide)
- [Next.js Server Actions Form Handling](https://www.deepintodev.com/blog/form-handling-in-nextjs) (MEDIUM confidence - verified approach)
- [Official Next.js Forms Guide](https://nextjs.org/docs/app/guides/forms) (HIGH confidence - official docs)

### Admin UI Components

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| shadcn/ui components | Latest | Admin interface | Use same component library as public site. Consistent design system. Forms, tables, modals, dialogs all available. | HIGH |
| React Hook Form + Zod | See above | Admin forms | Same validation approach. Type-safe CRUD operations. | HIGH |
| Custom admin layout | N/A | Admin panel structure | Build custom. Simple needs (single user, basic CRUD). No need for heavy admin framework. | HIGH |

**Rationale:** Don't use a pre-built admin framework (like Payload CMS or Refine) because:
1. **Single user, simple CRUD** - No need for user management, roles, permissions
2. **Custom portfolio data** - Your schema is unique (projects, experience, skills, about)
3. **Control & flexibility** - Build exactly what you need, no framework constraints
4. **Lighter bundle** - No admin framework overhead

Build a custom admin panel with shadcn/ui components. Use Server Actions for mutations. It's simpler and more maintainable.

**Alternatives Considered:**

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Admin Panel | Custom with shadcn/ui | Payload CMS | Too complex for single-user. Opinionated structure. You already have Prisma schema. |
| Admin Panel | Custom | Refine | Framework overhead. Your needs are simple (CRUD forms). Custom is lighter. |
| Admin Panel | Custom | NextAdmin templates | Templates are generic. Portfolio needs custom data models. Build from scratch with shadcn/ui. |

**Approach:**
```typescript
// Use Next.js App Router protected routes
// app/admin/layout.tsx - Check auth with Auth.js
// app/admin/projects/page.tsx - CRUD with Server Actions
// Components from shadcn/ui (Table, Form, Dialog, etc.)
```

**Sources:**
- [Next.js Admin Approaches](https://nextjstemplates.com/blog/admin-dashboard-templates) (MEDIUM confidence - verified approaches)

### Image Optimization

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| next/image | Native | Image component | Built into Next.js. Automatic optimization, lazy loading, responsive images. | HIGH |
| Sharp | 0.33+ | Image processing | Recommended for production. 40-70% file size reduction. Native Next.js integration. | HIGH |

**Rationale:** Use Next.js's built-in `next/image` component for all images. Automatic WebP/AVIF conversion, responsive srcsets, lazy loading. Sharp is the production image optimizer (faster than default squoosh).

**Installation:**
```bash
npm install sharp
```

**Sources:**
- [Next.js Image Optimization](https://nextjs.org/docs/app/getting-started/images) (HIGH confidence - official docs)
- [Sharp for Production](https://nextjs.org/docs/messages/install-sharp) (HIGH confidence - official recommendation)

### Deployment & Infrastructure

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Netlify | Latest | Hosting platform | Existing deployment target. Supports Next.js 15 out of box. Automatic builds. Edge functions. PostgreSQL via Neon/Supabase. | HIGH |
| Neon or Supabase | Latest | Managed PostgreSQL | Serverless Postgres. Netlify-compatible. Connection pooling. Free tier available. | HIGH |

**Rationale:** Continue with Netlify. As of 2025, Netlify fully supports Next.js 15 with the OpenNext adapter, handling App Router, Server Components, streaming, and ISR automatically. No configuration needed.

For PostgreSQL, use a managed service (Neon or Supabase) rather than self-hosted. Benefits:
- Connection pooling (essential for serverless)
- Automatic backups
- Easy Netlify integration via environment variables

**Installation:**
```bash
# Netlify auto-detects Next.js
# Just connect Git repo

# For PostgreSQL, update .env
DATABASE_URL="postgresql://..."
```

**Sources:**
- [Next.js on Netlify 2025](https://www.netlify.com/blog/deploy-nextjs-15/) (HIGH confidence - official Netlify docs)
- [Netlify Next.js Best Practices](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) (HIGH confidence - official docs)

## Complete Installation Script

```bash
# Create Next.js 15 project
npx create-next-app@latest portfolio-redesign --typescript --tailwind --app --src-dir

cd portfolio-redesign

# Core dependencies
npm install next@latest react@latest react-dom@latest

# Styling
npm install tailwindcss@next @tailwindcss/postcss@next

# UI Components (shadcn/ui)
npx shadcn@latest init
npx shadcn@latest add button card form input label table dialog

# Animations
npm install motion lenis

# Database
npm install prisma @prisma/client
npm install -D prisma

# Authentication
npm install next-auth@beta bcrypt
npm install -D @types/bcrypt

# Forms & Validation
npm install react-hook-form zod @hookform/resolvers

# Image optimization
npm install sharp

# Utilities
npm install clsx tailwind-merge
```

## Development Dependencies

```bash
npm install -D \
  @types/node \
  @types/react \
  @types/react-dom \
  eslint \
  eslint-config-next \
  prettier \
  prettier-plugin-tailwindcss
```

## Environment Variables

```bash
# .env.local
DATABASE_URL="postgresql://user:password@host:5432/dbname"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-random-secret"
```

## Stack Summary by Phase

| Phase | Technologies Needed |
|-------|---------------------|
| **Foundation** | Next.js 15, TypeScript, Tailwind CSS v4, shadcn/ui setup |
| **Database** | Prisma schema, migrations, PostgreSQL connection |
| **Public Pages** | next/image, Framer Motion, Lenis, Intersection Observer |
| **Admin Panel** | Auth.js, React Hook Form, Zod, Server Actions, shadcn/ui forms |
| **Animations** | Framer Motion advanced (page transitions, scroll animations) |
| **Deployment** | Netlify, environment variables, sharp for images |

## Technologies to AVOID

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Create React App | Deprecated. No SSR, poor performance. | Next.js (already chosen) |
| CSS-in-JS (styled-components, Emotion) | Runtime overhead. Slower than Tailwind. Not Next.js best practice in 2025. | Tailwind CSS |
| Material UI | Too opinionated for portfolios. Large bundle. | shadcn/ui |
| GSAP for UI animations | Imperative, overkill for React UI work. | Framer Motion |
| Locomotive Scroll | Deprecated/unmaintained. | Lenis |
| Custom auth from scratch | Security risks, time-consuming. | Auth.js v5 |
| REST API routes | Server Actions are the Next.js 15 standard. | Server Actions |
| Class components | Outdated React pattern. | Functional components + hooks |

## Version Strategy

**Pin major versions, allow minor/patch updates:**

```json
{
  "dependencies": {
    "next": "^15.5.0",
    "react": "^19.0.0",
    "motion": "^12.27.0",
    "tailwindcss": "^4.1.0"
  }
}
```

This allows bug fixes and minor features while preventing breaking changes.

## Confidence Assessment

| Technology | Confidence | Source Quality |
|-----------|------------|----------------|
| Next.js 15+ | HIGH | Official docs, 2025 releases verified |
| Tailwind CSS v4 | HIGH | Official release notes |
| shadcn/ui | HIGH | Community consensus, verified comparisons |
| Framer Motion | HIGH | Official docs, verified comparisons with GSAP |
| Lenis | HIGH | GitHub repo, verified smooth scroll comparisons |
| Prisma 6.19 | HIGH | Official release notes |
| Auth.js v5 | MEDIUM | Beta status, but stable and widely used |
| PostgreSQL on Netlify | HIGH | Official Netlify docs |

## Open Questions & Research Gaps

**None critical.** Stack is well-defined based on 2025 best practices and existing constraints (Next.js, PostgreSQL, Netlify).

**Minor unknowns:**
- Exact Prisma schema (define during Phase 1: Foundation)
- Specific admin UI layouts (design during Phase 4: Admin Panel)
- Animation timings/easing (refine during Phase 3: Animations)

These are implementation details, not stack decisions.

## Stack Decision Matrix

When choosing between options during implementation:

| Question | Answer | Rationale |
|----------|--------|-----------|
| Client or Server Component? | Server by default. Client only when needed (interactivity, hooks). | Next.js 15 best practice. Server components are faster. |
| Page Router or App Router? | App Router exclusively. | Next.js recommendation for new projects. Better performance, modern patterns. |
| CSS Modules or Tailwind? | Tailwind exclusively. | Consistent with stack. Faster development. |
| API Routes or Server Actions? | Server Actions for mutations. API routes only for external webhooks. | Next.js 15 standard. Simpler than API routes. |
| SQLite or PostgreSQL? | PostgreSQL (already chosen). | Constraint from existing project. |
| Self-hosted or managed DB? | Managed (Neon/Supabase). | Serverless-friendly. Connection pooling. Easier ops. |

## Final Recommendation

**This stack is production-ready for a modern portfolio website in 2025-2026.**

Strengths:
- Proven technologies with strong communities
- Excellent developer experience
- High performance (Server Components, SSR, image optimization)
- Maintainable (TypeScript, Zod, type-safe everything)
- Scalable (though single-user admin keeps it simple)

Trade-offs:
- Auth.js v5 is technically beta (but stable in practice)
- Tailwind CSS v4 is very new (April 2025), but backwards compatible

**Confidence: HIGH** - This stack follows 2025 best practices verified by official documentation, community consensus, and recent releases.

## Sources

**Official Documentation (HIGH confidence):**
- [Next.js 15.5 Release](https://nextjs.org/blog/next-15-5)
- [Tailwind CSS v4.1](https://tailwindcss.com/blog/tailwindcss-v4-1)
- [Prisma 6.19.0](https://www.prisma.io/blog/announcing-prisma-6-19-0)
- [Next.js Forms Guide](https://nextjs.org/docs/app/guides/forms)
- [Next.js Image Optimization](https://nextjs.org/docs/app/getting-started/images)
- [Netlify Next.js Support](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
- [Auth.js Migration Guide](https://authjs.dev/getting-started/migrating-to-v5)
- [Motion (Framer Motion) Docs](https://motion.dev/docs)

**Community Resources (MEDIUM confidence):**
- [Next.js Best Practices 2025](https://www.raftlabs.com/blog/building-with-next-js-best-practices-and-benefits-for-performance-first-teams/)
- [shadcn/ui vs MUI vs Chakra 2025](https://asepalazhari.com/blog/shadcn-ui-vs-chakra-ui-vs-material-ui-component-battle-2025)
- [Framer Motion vs GSAP Comparison](https://tharakasachin98.medium.com/gsap-vs-framer-motion-a-comprehensive-comparison-0e4888113825)
- [React Hook Form + Zod Best Practices](https://wasp.sh/blog/2025/01/22/advanced-react-hook-form-zod-shadcn)
- [Smooth Scroll Libraries Comparison](https://www.borndigital.be/blog/our-smooth-scrolling-libraries)

**GitHub Repositories (HIGH confidence for technical specs):**
- [Lenis Smooth Scroll](https://github.com/darkroomengineering/lenis)
- [Next.js Releases](https://github.com/vercel/next.js/releases)
- [Prisma Releases](https://github.com/prisma/prisma/releases)
