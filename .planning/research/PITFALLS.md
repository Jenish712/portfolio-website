# Domain Pitfalls: Next.js Portfolio with Animations & Admin CMS

**Domain:** Modern portfolio website with Next.js App Router, animations, and admin CMS
**Researched:** 2026-01-24
**Confidence:** HIGH (verified with official Next.js, Prisma documentation + 2026 vulnerability reports)

---

## Critical Pitfalls

Mistakes that cause security breaches, rewrites, or major production issues.

### Pitfall 1: Relying Solely on Middleware for Admin Authorization

**What goes wrong:** Middleware authorization can be completely bypassed through HTTP header manipulation (CVE-2025-29927), allowing unauthorized access to admin panels.

**Why it happens:** Developers assume middleware is a security boundary and don't implement defense-in-depth. The critical vulnerability (CVSS 9.1) allows attackers to bypass all middleware checks by adding: `x-middleware-subrequest: middleware:middleware:middleware:middleware:middleware`.

**Consequences:**
- Complete admin panel access for unauthorized users
- Data breaches and content manipulation
- Affects Next.js versions 11.1.4 through 15.2.2 in self-hosted deployments

**Prevention:**
1. **Never rely on middleware alone** - Treat it as optimistic UI/UX layer only
2. **Implement Data Access Layer (DAL)** - Centralize all authorization checks in a dedicated layer
3. **Check authorization at data source** - Every Server Component and Server Action must verify permissions independently
4. **Use defense-in-depth** - Multiple security layers like an onion

```typescript
// BAD: Only middleware protection
export default async function middleware(req) {
  const session = await decrypt(cookie)
  if (!session) return redirect('/login')
  return NextResponse.next()
}

// GOOD: Authorization in Server Component + DAL
export default async function AdminDashboard() {
  const session = await verifySession() // DAL check
  if (session?.user?.role !== 'admin') {
    redirect('/') // Deny access
  }
  const data = await getAdminData(session.userId) // Another DAL check
  return <Dashboard data={data} />
}
```

**Detection:**
- No authorization checks visible in Server Components
- Only middleware.ts contains auth logic
- Server Actions don't verify user permissions

**Phase mapping:** Phase 1 (Foundation) - Must establish DAL pattern from start

**Sources:**
- [Critical Next.js Vulnerability CVE-2025-29927](https://thehackernews.com/2025/03/critical-nextjs-vulnerability-allows.html)
- [Next.js Authentication Guide](https://nextjs.org/docs/app/guides/authentication)
- [Next.js Data Security Guide](https://nextjs.org/docs/app/guides/data-security)

---

### Pitfall 2: Trusting Client-Side Parameters for Security Decisions

**What goes wrong:** Using searchParams, form data, or URL parameters for authorization checks allows trivial security bypasses.

**Why it happens:** Developers forget that all client data is untrusted and can be manipulated through browser DevTools or direct API calls.

**Consequences:**
- Users can grant themselves admin privileges via URL: `?isAdmin=true`
- Unauthorized data access and modifications
- Complete admin panel compromise

**Prevention:**

```typescript
// BAD: Trusting client-provided data
export default async function Page({ searchParams }) {
  const isAdmin = searchParams.get('isAdmin')
  if (isAdmin === 'true') {
    return <AdminPanel />
  }
}

// GOOD: Server-side verification
import { verifySession } from './auth'

export default async function Page() {
  const session = await verifySession()
  if (session?.user?.role !== 'admin') {
    redirect('/')
  }
  return <AdminPanel />
}
```

**Official warning from Next.js docs:**
> "searchParams is an untrusted value. If you need to use the value for authorization, you must verify it server-side."

**Detection:**
- Authorization logic references `searchParams`, `params`, or `formData` directly
- No server-side session verification before displaying protected content

**Phase mapping:** Phase 1 (Foundation) - Establish session verification pattern immediately

**Sources:**
- [Next.js Data Security Guide](https://nextjs.org/docs/app/guides/data-security)
- [Complete Next.js Security Guide 2025](https://www.turbostarter.dev/blog/complete-nextjs-security-guide-2025-authentication-api-protection-and-best-practices)

---

### Pitfall 3: Exposing Sensitive User Data to Client Components

**What goes wrong:** Passing entire database objects or user records to Client Components exposes passwords, tokens, and PII in the client bundle.

**Why it happens:** Convenience - it's easier to pass the whole `user` object than to create DTOs (Data Transfer Objects).

**Consequences:**
- Passwords, API keys, and PII visible in browser DevTools
- Sensitive data in client-side JavaScript bundles
- GDPR violations and security breaches

**Prevention:**

```typescript
// BAD: Entire user object passed to client
'use client'
export function Profile({ user }: { user: User }) {
  return <div>{user.name}</div>
  // user.password is in the client bundle!
}

// GOOD: Only necessary fields via DTO
export async function getPublicUserData(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } })
  return {
    id: user.id,
    name: user.name,
    // NOT returned: password, apiKey, phoneNumber
  }
}

'use client'
export function Profile({ name }: { name: string }) {
  return <div>{name}</div>
}
```

**Detection:**
- Client Components accept `User`, `Session`, or database model types
- Props include more fields than the component uses
- No DTO layer between database and client

**Phase mapping:** Phase 1 (Foundation) - Establish DTO pattern before building any features

**Sources:**
- [Next.js Data Security Guide](https://nextjs.org/docs/app/guides/data-security)
- [Next.js Authentication Best Practices 2025](https://embarkingonvoyage.com/blog/next-js-authentication-and-authorization-2025-best-practices-for-secure-web-development/)

---

### Pitfall 4: Using `prisma migrate dev` in Production

**What goes wrong:** The `migrate dev` command resets databases and generates artifacts, causing complete data loss in production.

**Why it happens:** Confusion between development and production migration commands, or copying commands from local development scripts.

**Consequences:**
- **Complete database reset and data loss**
- Production downtime during unintended schema changes
- Irreversible damage without backups

**Prevention:**

```bash
# BAD: Development command in production
npm run build && prisma migrate dev && npm start

# GOOD: Production deployment command
npm run build && prisma migrate deploy && npm start
```

**Official Prisma warning:**
> "migrate dev is a development command and should never be used in a production environment."

**Additional mistakes:**
- Running `migrate deploy` locally against production database URL
- Not using automated CI/CD pipelines for migrations
- Missing advisory locking awareness (10-second timeout)

**Detection:**
- Production deployment scripts contain `prisma migrate dev`
- Manual database migrations instead of CI/CD automation
- No migration rollback strategy

**Phase mapping:** Phase 1 (Foundation) - Configure CI/CD with correct migration commands before first deploy

**Sources:**
- [Prisma Production Workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production)
- [Prisma Migration Troubleshooting](https://www.prisma.io/docs/guides/migrate/production-troubleshooting)

---

### Pitfall 5: Animation-Induced Hydration Errors

**What goes wrong:** Animations that run during SSR cause hydration mismatches, breaking interactivity and causing console errors.

**Why it happens:** Animation libraries like Framer Motion use browser APIs (window, document) that don't exist during server-side rendering.

**Consequences:**
- Hydration errors breaking React interactivity
- Console filled with warnings in production
- Broken animations on initial page load
- SEO penalties from hydration failures

**Prevention:**

```typescript
// BAD: Animation runs during SSR
import { motion } from 'framer-motion'

export default function Hero() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      Content
    </motion.div>
  )
}

// GOOD: Client-only animation component
'use client'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export default function Hero() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <motion.div
      initial={{ opacity: mounted ? 0 : 1 }}
      animate={{ opacity: 1 }}
    >
      Content
    </motion.div>
  )
}
```

**Alternative approach - dynamic import with SSR disabled:**

```typescript
import dynamic from 'next/dynamic'

const AnimatedComponent = dynamic(() => import('./AnimatedComponent'), {
  ssr: false
})
```

**Additional issue:** Using `useEffect` to fix hydration can cause visible animation flashes on page load, which looks unprofessional on portfolio sites.

**Detection:**
- Console shows "Hydration failed" errors
- Text content mismatch warnings
- Animations play twice on initial load
- Components using Framer Motion without `'use client'` directive

**Phase mapping:** Phase 2 (Animation System) - Establish animation patterns that prevent hydration errors

**Sources:**
- [Resolving Hydration Mismatch Errors in Next.js](https://blog.logrocket.com/resolving-hydration-mismatch-errors-next-js/)
- [Framer Motion Compatibility in Next.js 14](https://medium.com/@dolce-emmy/resolving-framer-motion-compatibility-in-next-js-14-the-use-client-workaround-1ec82e5a0c75)

---

### Pitfall 6: React 19 Incompatibility with Framer Motion

**What goes wrong:** Framer Motion doesn't support React 19, causing runtime errors in Next.js 15 applications.

**Why it happens:** Next.js 15 uses React 19 by default, but Framer Motion hasn't released compatible versions yet.

**Consequences:**
- Complete animation system failure
- Runtime errors in production
- Forced React downgrade creates version conflicts

**Prevention:**

1. **Check compatibility before upgrading:**
```json
// package.json - Stay on compatible versions
{
  "dependencies": {
    "next": "14.2.x", // Stay on Next.js 14 until Framer Motion updates
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "framer-motion": "^11.x"
  }
}
```

2. **Monitor Framer Motion compatibility:**
- Follow [Framer Motion GitHub issues](https://github.com/framer/motion/issues/2398)
- Check for React 19 support announcements before upgrading Next.js

**Workaround (not recommended):**
Some developers downgrade React 19 to 18 while keeping Next.js 15, but this creates version mismatches and unpredictable behavior.

**Detection:**
- Runtime errors mentioning React version incompatibility
- Animations not rendering in production
- Console warnings about peer dependency conflicts

**Phase mapping:** Phase 1 (Foundation) - Lock compatible versions before starting animation work

**Sources:**
- [Framer Motion React 19 Discussion](https://github.com/vercel/next.js/discussions/72228)
- [Framer Motion Bug Reports](https://github.com/framer/motion/issues/2398)

---

## Moderate Pitfalls

Mistakes that cause delays, technical debt, or performance issues.

### Pitfall 7: Exit Animations Don't Work in App Router

**What goes wrong:** Framer Motion's `AnimatePresence` doesn't trigger exit animations during route transitions in Next.js App Router.

**Why it happens:** App Router's rendering model doesn't preserve exiting components long enough for exit animations to play.

**Consequences:**
- Jarring page transitions without smooth exits
- Portfolio feels unpolished and incomplete
- Workarounds are fragile and rely on unexposed Next.js internals

**Prevention:**

1. **Avoid relying on exit animations** - Design animation system around enter animations only
2. **Keep exit animations short** (< 200ms) if attempting workarounds
3. **Consider alternative libraries** - GSAP has better App Router support for page transitions

**Current state (2026):**
- No official solution from Vercel/Framer Motion team
- Community workarounds exist but break between Next.js versions
- Transition Router library attempts to solve this but adds complexity

**Detection:**
- Page transitions only show enter animations
- AnimatePresence `exit` prop has no effect
- Route changes feel abrupt

**Phase mapping:** Phase 2 (Animation System) - Design animation strategy that doesn't depend on exit animations

**Sources:**
- [App Router Animation Issues](https://github.com/vercel/next.js/discussions/42658)
- [In-and-Out Page Transitions and Next.js App Router](https://medium.com/@camille.fontaine93/in-and-out-page-transitions-and-next-js-app-router-62f2b1637ad8)

---

### Pitfall 8: Animation Performance Degradation on Mobile

**What goes wrong:** Animations smooth on desktop stutter severely on mobile devices, degrading portfolio experience for majority of visitors.

**Why it happens:** Heavy animations, layout thrashing, and ignoring Interaction to Next Paint (INP) metrics.

**Consequences:**
- Portfolio feels broken on mobile (60%+ of traffic)
- Poor Core Web Vitals scores
- SEO penalties from Google's INP metric
- Lost opportunities from frustrated visitors

**Prevention:**

1. **Test on mobile from day one:**
```bash
# Use Chrome DevTools throttling
# Set to "Slow 3G" + "4x CPU slowdown"
```

2. **Animate transform and opacity only:**
```typescript
// BAD: Triggers layout recalculation
<motion.div animate={{ width: 500, height: 300 }} />

// GOOD: Uses GPU acceleration
<motion.div animate={{
  scale: 1.2,      // transform
  opacity: 1,      // opacity
  x: 100,          // transform
  rotate: 45       // transform
}} />
```

3. **Use `will-change` sparingly:**
```css
/* Only on elements that will definitely animate */
.hero-section {
  will-change: transform, opacity;
}
```

4. **Monitor INP metrics:**
- Target: < 200ms
- INP is now "make-or-break" for JavaScript-heavy sites in 2026

**Detection:**
- Animations smooth on desktop, stutter on mobile
- Layout shifts during animations
- INP scores > 200ms in Chrome DevTools

**Phase mapping:** Phase 2 (Animation System) - Establish performance budgets and mobile testing protocol

**Sources:**
- [JavaScript SEO in 2026](https://zumeirah.com/javascript-seo-in-2026/)
- [Framer Motion Performance Tips](https://tillitsdone.com/blogs/framer-motion-performance-tips/)
- [10 Next.js Performance Mistakes](https://medium.com/@jigsz6391/10-nextjs-mistakes-slowing-your-app-and-how-to-fix-them-fast-e792a4ff5caf)

---

### Pitfall 9: Over-Engineering the Admin CMS

**What goes wrong:** Building a complex, feature-rich admin panel for a single-user portfolio that needs basic CRUD operations.

**Why it happens:** Excitement about building a "proper" CMS, or copying enterprise patterns for a simple use case.

**Consequences:**
- Weeks spent building admin features instead of portfolio content
- Complex codebase that's hard to maintain
- Over-engineered solution for updating a bio and project list

**Prevention:**

**For single-user portfolio, you need:**
- Login page (email/password)
- CRUD for projects, blog posts, about page
- Image upload
- That's it.

**You DON'T need:**
- User management system
- Role-based permissions (single user = single role)
- Activity logs and audit trails
- Advanced workflows or content approval
- Multi-language admin UI
- Plugin architecture

**Better approach:**
```typescript
// Simple admin structure
/app/admin/
  /login/page.tsx          // Single login page
  /layout.tsx              // Auth wrapper
  /projects/page.tsx       // List + inline edit
  /blog/page.tsx           // List + inline edit
  /settings/page.tsx       // Site settings
```

**Even simpler:** Consider headless CMS like Payload CMS or Sanity if you're spending more than 2 days building admin features.

**Detection:**
- Admin panel has more features than the public site
- Building "reusable CMS framework"
- More than 5 admin routes for a portfolio
- Discussing "CMS architecture" for a single-user site

**Phase mapping:** Phase 3 (Admin Panel) - Timebox admin work to 2-3 days max, use existing solutions if exceeding

**Sources:**
- [The Unexpected Hard Parts of Building a Portfolio](https://dev.to/itsugo/the-unexpected-hard-parts-of-building-a-portfolio-in-nextjs-16-12po)
- Portfolio best practices 2026 research

---

### Pitfall 10: Prisma Connection Pool Exhaustion in Development

**What goes wrong:** Hot-reloading in Next.js dev mode creates new Prisma Client instances, exhausting PostgreSQL connection limits.

**Why it happens:** Each hot-reload creates a new database connection without closing the previous one.

**Consequences:**
- "Too many connections" errors during development
- Development server becomes unusable
- Frustration and wasted debugging time

**Prevention:**

**Use singleton pattern for Prisma Client:**

```typescript
// lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

**For hosted PostgreSQL (Supabase, Neon):**
```env
# Use connection pooling URLs
DATABASE_URL="postgres://user:pass@host/db?pgbouncer=true"
```

**Detection:**
- PostgreSQL error: "remaining connection slots reserved"
- Development server crashes after several hot-reloads
- Connection count increases in database dashboard

**Phase mapping:** Phase 1 (Foundation) - Set up Prisma singleton before writing any database queries

**Sources:**
- [Prisma PostgreSQL Guide 2026](https://www.coronium.io/blog/postgresql-prisma-comprehensive-guide-2025)
- [Prisma Best Practices](https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections)

---

### Pitfall 11: Schema Drift from Production Hotfixes

**What goes wrong:** Making direct database changes in production creates "schema drift" - database structure no longer matches migration history.

**Why it happens:** Emergency fixes, manual data corrections, or testing queries directly in production database.

**Consequences:**
- `prisma migrate deploy` fails with cryptic errors
- Cannot deploy new migrations until drift is resolved
- Manual intervention required to sync schema
- Production deployment blocked

**Prevention:**

1. **Never modify production schema directly** - Always create migrations locally first
2. **If emergency hotfix needed** - Document it immediately and create corresponding migration
3. **Use Prisma's baselining** - For resolving existing drift

**Detecting drift:**
```bash
# Check for schema drift
npx prisma migrate diff \
  --from-schema-datamodel prisma/schema.prisma \
  --to-schema-datasource DATABASE_URL
```

**Resolving drift:**
```bash
# Create baseline migration matching current production state
npx prisma migrate resolve --applied "initial_migration"
```

**Detection:**
- Migration deployment fails with "schema drift detected"
- Local schema doesn't match production database structure
- New migrations fail to apply

**Phase mapping:** Phase 1 (Foundation) - Establish "no direct production changes" policy from start

**Sources:**
- [Prisma Production Troubleshooting](https://www.prisma.io/docs/guides/migrate/production-troubleshooting)
- [Prisma Patching & Hotfixing](https://www.prisma.io/docs/orm/prisma-migrate/workflows/patching-and-hotfixing)

---

### Pitfall 12: SEO Penalties from Client-Side Rendering

**What goes wrong:** Using client-side rendering for portfolio content makes it invisible to search engines and AI crawlers.

**Why it happens:** Defaulting to `'use client'` for everything, or not understanding Next.js rendering strategies.

**Consequences:**
- Portfolio invisible to Google, LinkedIn, AI search engines
- No social media preview cards (Open Graph)
- AI tools (ChatGPT, Perplexity) can't index your work
- Lost job/client opportunities from search traffic

**Prevention:**

**Portfolio pages that MUST be server-rendered:**
- Home page (bio, skills, highlights)
- Projects page (project listings)
- Individual project pages (case studies)
- Blog posts
- About page

**Pages that CAN be client-rendered:**
- Admin panel (behind auth, no SEO needed)
- Interactive demos (already client-side)

```typescript
// BAD: Client component for portfolio content
'use client'
export default function Projects({ projects }) {
  return <ProjectList projects={projects} />
}

// GOOD: Server Component fetches and renders
export default async function Projects() {
  const projects = await getProjects() // Server-side fetch
  return <ProjectList projects={projects} /> // SSR
}
```

**Critical for 2026:** AI search engines (Perplexity, ChatGPT, Google AI Overviews) don't execute JavaScript - they scrape raw HTML only.

**Detection:**
- View page source (Ctrl+U) - if content is missing, it's client-rendered
- Social media shares show no preview
- Google Search Console shows indexing issues

**Phase mapping:** Phase 4 (Public Pages) - Use Server Components by default, only add `'use client'` when necessary

**Sources:**
- [JavaScript SEO in 2026](https://zumeirah.com/javascript-seo-in-2026/)
- [Next.js SEO Guide](https://strapi.io/blog/nextjs-seo)

---

## Minor Pitfalls

Mistakes that cause annoyance but are fixable.

### Pitfall 13: Missing Scroll Restoration During Transitions

**What goes wrong:** Page transitions maintain scroll position from previous page, causing users to land mid-page.

**Why it happens:** Next.js App Router doesn't automatically reset scroll during animated transitions.

**Consequences:**
- Confusing navigation experience
- Users land at random scroll positions
- Portfolio feels broken

**Prevention:**

```typescript
// Add scroll={false} to all Link components with transitions
import Link from 'next/link'

<Link href="/projects" scroll={false}>
  Projects
</Link>

// Then handle scroll manually in transition component
'use client'
export function PageTransition({ children }) {
  const pathname = usePathname()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return <motion.div>{children}</motion.div>
}
```

**Detection:**
- Page navigation doesn't reset scroll position
- Navigating to new pages shows middle of content first

**Phase mapping:** Phase 2 (Animation System) - Include scroll restoration in transition wrapper

**Sources:**
- [Next.js Page Transitions with Framer Motion](https://maxschmitt.me/posts/nextjs-page-transitions-framer-motion/)

---

### Pitfall 14: Netlify Function Bundle Size Exceeded

**What goes wrong:** Large dependencies or excessive pre-rendered pages exceed Netlify's 250MB function bundle limit.

**Why it happens:** Including unnecessary dependencies, large image processing libraries, or pre-rendering hundreds of pages.

**Consequences:**
- Deployment fails at build time
- Cannot deploy to production
- Need to refactor or change hosting

**Prevention:**

1. **Analyze bundle size:**
```bash
npm run build
# Check .next folder size
```

2. **Use dynamic rendering for large page sets:**
```typescript
// Instead of pre-rendering all blog posts
export async function generateStaticParams() {
  // Only pre-render recent posts
  const posts = await getRecentPosts(10)
  return posts.map(post => ({ slug: post.slug }))
}

// Use ISR for others
export const revalidate = 3600 // 1 hour
```

3. **Move heavy dependencies to client:**
```typescript
// Don't import image processing in Server Components
import dynamic from 'next/dynamic'

const ImageEditor = dynamic(() => import('./ImageEditor'), {
  ssr: false // Don't include in server bundle
})
```

**Detection:**
- Netlify build fails with "function bundle too large"
- `.next` folder exceeds 200MB
- Long build times (> 5 minutes)

**Phase mapping:** Phase 5 (Deployment) - Monitor bundle size from first deploy

**Sources:**
- [Netlify Next.js Troubleshooting](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/legacy-runtime/troubleshooting/)

---

### Pitfall 15: Accessibility Ignored Until End

**What goes wrong:** Building entire portfolio without considering accessibility, then scrambling to add alt text and ARIA labels before launch.

**Why it happens:** Treating accessibility as "nice to have" instead of core requirement.

**Consequences:**
- Portfolio unusable for screen reader users
- Keyboard navigation broken
- Legal risk in some jurisdictions
- Lost opportunities (some clients require accessibility)

**Prevention:**

**From day one:**

1. **Alt text for all images:**
```tsx
<Image
  src="/project.jpg"
  alt="Dashboard showing analytics charts with dark mode UI"
  // Not: alt="screenshot" or alt=""
/>
```

2. **Semantic HTML:**
```tsx
// BAD
<div onClick={handleClick}>Submit</div>

// GOOD
<button onClick={handleClick}>Submit</button>
```

3. **Keyboard navigation:**
- Test with Tab key only
- All interactive elements must be focusable
- Visible focus indicators

4. **Language attribute:**
```tsx
// app/layout.tsx
<html lang="en">
```

5. **Form validation with aria-live:**
```tsx
<div role="alert" aria-live="polite">
  {error && <p>{error}</p>}
</div>
```

**Testing:**
```bash
# Install eslint accessibility plugin (included in Next.js)
npm run lint
# Will catch many a11y issues
```

**Detection:**
- No alt text on images
- Navigation with Tab key broken
- Screen reader can't access content
- eslint warnings about accessibility

**Phase mapping:** All phases - Include accessibility in acceptance criteria for every feature

**Sources:**
- [Next.js Accessibility Guide](https://nextjs.org/docs/architecture/accessibility)
- [Inclusive Development Practices in Next.js](https://www.deque.com/blog/inclusive-development-practices-in-next-js-projects/)

---

### Pitfall 16: Missing Error Boundaries

**What goes wrong:** Single component error crashes entire page, showing blank screen or generic error.

**Why it happens:** Not implementing error boundaries, especially for animated components that might fail.

**Consequences:**
- Blank portfolio page from minor component error
- No graceful degradation
- Poor user experience

**Prevention:**

```typescript
// app/error.tsx - Automatic error boundary
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  )
}

// For specific components
import { ErrorBoundary } from 'react-error-boundary'

<ErrorBoundary fallback={<div>Animation failed to load</div>}>
  <ComplexAnimation />
</ErrorBoundary>
```

**Detection:**
- White screen of death in production
- Errors in one section break entire page
- No fallback UI for failed components

**Phase mapping:** Phase 1 (Foundation) - Set up global error boundaries before building features

**Sources:**
- [Next.js Error Handling](https://nextjs.org/docs/app/building-your-application/routing/error-handling)

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Foundation | Middleware-only auth | Establish DAL pattern with verifySession() from start |
| Foundation | Prisma singleton missing | Set up connection pooling singleton before first query |
| Foundation | Wrong migration command | Configure CI/CD with `prisma migrate deploy`, never `dev` |
| Animation System | Hydration errors | All Framer Motion components need `'use client'` + mounted state |
| Animation System | React 19 incompatibility | Lock Next.js 14 + React 18 until Framer Motion updates |
| Animation System | Exit animations broken | Design system around enter animations only |
| Animation System | Mobile performance | Test on throttled mobile from day one |
| Admin Panel | Over-engineering | Timebox to 2-3 days, consider Payload CMS if exceeding |
| Admin Panel | Client-side auth checks | Never trust searchParams for authorization |
| Admin Panel | Exposing sensitive data | Implement DTO layer for all client-facing data |
| Public Pages | CSR for content | Use Server Components by default, client only when needed |
| Public Pages | Missing metadata | Add Open Graph tags to all portfolio pages |
| Deployment | Bundle size limit | Monitor .next folder size, use dynamic imports |
| Deployment | Schema drift | Never modify production database directly |
| All Phases | Accessibility ignored | Include in DoD for every feature |

---

## Critical Success Factors

To avoid these pitfalls, establish these patterns from Phase 1:

1. **Security-first architecture:**
   - Data Access Layer (DAL) for all authorization
   - DTO pattern for client data
   - Server-side session verification
   - No client-side security decisions

2. **Animation best practices:**
   - `'use client'` + mounted state for all animations
   - Transform/opacity only for mobile performance
   - No reliance on exit animations
   - Test on throttled mobile continuously

3. **Database safety:**
   - Prisma singleton pattern
   - CI/CD with `migrate deploy`
   - No direct production schema changes
   - Connection pooling for hosted PostgreSQL

4. **Deployment hygiene:**
   - Monitor bundle sizes
   - Use Server Components by default
   - Progressive enhancement
   - Error boundaries everywhere

5. **Scope discipline:**
   - Timebox admin panel work
   - Accessibility from day one
   - Performance budgets enforced
   - "Done is better than perfect"

---

## Confidence Assessment

| Category | Confidence | Verification |
|----------|-----------|--------------|
| Security vulnerabilities | **HIGH** | Official CVE reports, Next.js docs, verified with official guides |
| Animation pitfalls | **HIGH** | Official GitHub issues, Framer Motion docs, community consensus |
| Prisma best practices | **HIGH** | Official Prisma documentation verified via WebFetch |
| SEO concerns | **MEDIUM** | 2026 blog posts, verified general principles |
| Deployment issues | **MEDIUM** | Netlify docs + community forums, common patterns |
| Over-engineering | **MEDIUM** | Industry best practices, portfolio-specific advice |

---

## Research Quality Notes

**Strengths:**
- Critical security vulnerabilities verified with CVE reports and official docs
- Next.js and Prisma best practices sourced directly from official documentation
- Animation issues cross-referenced with GitHub issue discussions
- Current information from 2025-2026 sources

**Limitations:**
- Some SEO and performance recommendations based on blog posts (though from credible sources)
- Over-engineering advice is general best practices, not portfolio-specific research
- Framer Motion React 19 compatibility is ongoing issue, status may change

**Recommended validation:**
- Test Framer Motion + React 19 compatibility before finalizing stack
- Verify Netlify bundle limits haven't changed since research date
- Check for Next.js security updates after 15.2.3

---

## Sources Summary

**High Confidence (Official Documentation):**
- [Next.js Authentication Guide](https://nextjs.org/docs/app/guides/authentication)
- [Next.js Data Security Guide](https://nextjs.org/docs/app/guides/data-security)
- [Prisma Production Workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production)
- [Netlify Next.js Documentation](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)

**High Confidence (CVE Reports):**
- [CVE-2025-29927 Middleware Bypass](https://thehackernews.com/2025/03/critical-nextjs-vulnerability-allows.html)
- [CVE-2025-55182 & CVE-2025-66478 React2Shell](https://www.upwind.io/feed/critical-security-alert-unauthenticated-rce-in-react-next-js-cve-2025-55182-cve-2025-66478)

**Medium Confidence (Community & Recent Articles):**
- [JavaScript SEO in 2026](https://zumeirah.com/javascript-seo-in-2026/)
- [Framer Motion GitHub Issues](https://github.com/framer/motion/issues/2398)
- [App Router Page Transitions](https://medium.com/@camille.fontaine93/in-and-out-page-transitions-and-next-js-app-router-62f2b1637ad8)
- [Next.js Security Guide 2025](https://www.turbostarter.dev/blog/complete-nextjs-security-guide-2025-authentication-api-protection-and-best-practices)
