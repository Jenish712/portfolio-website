# Phase 2: Content Showcase - Research

**Researched:** 2026-01-25
**Domain:** Next.js 14 App Router, Performance Optimization, Accessibility, SEO
**Confidence:** HIGH

## Summary

Phase 2 builds public-facing portfolio pages using Next.js 14 App Router with Server Components for optimal performance and SEO. The standard approach leverages Next.js's built-in optimizations (next/image, metadata API, streaming with Suspense) combined with proven libraries for form handling (Zod validation, Resend email) and syntax highlighting (Shiki for server-side rendering).

Key architectural decisions:
- **Server Components by default** - Fetch data directly in page components using Prisma, stream UI with Suspense boundaries
- **Static generation with ISR** - Use generateStaticParams for project detail pages to pre-render at build time with revalidation
- **Progressive enhancement** - Server Actions for forms work without JavaScript, enhanced with client-side validation
- **Performance-first** - next/image with priority prop for LCP images, skeleton loading states, optimized fonts

**Primary recommendation:** Build with Server Components and streaming SSR as the foundation. Use Client Components ("use client") only for interactivity (filters, forms, animations). This architecture delivers sub-2s load times on 3G while maintaining excellent SEO.

## Standard Stack

The established libraries/tools for Next.js 14 portfolio sites with performance requirements:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 14.2.35 | Framework | Already locked (CVE-2025-29927), App Router is current standard |
| React | 18.3.0 | UI library | Already locked (Framer Motion compatibility) |
| Tailwind CSS | 3.4.x | Styling | Mobile-first, built-in responsive utilities, excellent DX |
| TypeScript | 5.x | Type safety | Next.js default, catches errors at build time |
| Prisma | 5.x | Database ORM | Already in Phase 1, direct queries in Server Components |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Zod | 3.x | Schema validation | Server Actions form validation, type-safe runtime checks |
| Resend | 4.x | Email delivery | Contact form submissions, developer-friendly API |
| React Email | 3.x | Email templates | Styled email templates with React components (optional) |
| Shiki | 1.x | Syntax highlighting | Project code snippets, high-fidelity server-side rendering |
| Framer Motion | 11.x+ | Animations | Already in use, scroll animations, page transitions |
| next-themes | 0.3.x | Theme switching | Already in Phase 1, dark mode support |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Zod | Yup, Joi | Zod has better TypeScript inference, smaller bundle |
| Resend | Nodemailer, SendGrid | Resend has simpler API for transactional emails, better DX |
| Shiki | Prism.js, Highlight.js | Shiki: better quality, server-only; Prism: faster, client-side friendly |
| React Email | MJML, plain HTML | React Email integrates with React/TypeScript, familiar syntax |

**Installation:**
```bash
npm install zod resend shiki
npm install -D @types/react-email  # if using React Email
```

## Architecture Patterns

### Recommended Project Structure
```
app/
├── (public)/              # Route group for public pages (no auth)
│   ├── page.tsx          # Homepage (hero + featured projects)
│   ├── projects/
│   │   ├── page.tsx      # All projects list with filters
│   │   └── [slug]/
│   │       └── page.tsx  # Project detail (static params)
│   ├── about/
│   │   └── page.tsx      # About with sidebar nav
│   └── contact/
│       └── page.tsx      # Contact form
├── actions/              # Server Actions (separate from components)
│   └── contact.ts        # Contact form submission action
├── components/
│   ├── ui/               # Reusable UI components
│   ├── project-card.tsx  # Project grid item
│   ├── project-filters.tsx  # Client component for filtering
│   └── navigation.tsx    # Main nav (could be server or client)
└── lib/
    ├── queries/          # Database queries (wrapped with cache())
    │   ├── projects.ts   # getProjects, getProjectBySlug, etc.
    │   ├── about.ts      # getAboutData, getSkills, getExperience
    │   └── featured.ts   # getFeaturedProjects
    └── email/            # Email templates (if using React Email)
```

### Pattern 1: Server Component Data Fetching with Parallel Loading
**What:** Fetch multiple data sources in parallel, stream UI with Suspense
**When to use:** Homepage, about page with multiple sections
**Example:**
```typescript
// app/(public)/page.tsx - Homepage
import { Suspense } from 'react'
import { getFeaturedProjects } from '@/lib/queries/projects'
import { getAboutData } from '@/lib/queries/about'

export default async function HomePage() {
  // Initiate both requests immediately (non-blocking)
  const featuredProjectsPromise = getFeaturedProjects()
  const aboutDataPromise = getAboutData()

  // Await in parallel
  const [featuredProjects, aboutData] = await Promise.all([
    featuredProjectsPromise,
    aboutDataPromise,
  ])

  return (
    <>
      <HeroSection data={aboutData} />
      <Suspense fallback={<ProjectsSkeleton />}>
        <FeaturedProjects projects={featuredProjects} />
      </Suspense>
    </>
  )
}
```

### Pattern 2: Static Generation with ISR for Project Pages
**What:** Pre-render project detail pages at build time, revalidate periodically
**When to use:** Dynamic routes with relatively stable content (projects, blog posts)
**Example:**
```typescript
// app/(public)/projects/[slug]/page.tsx
import { cache } from 'react'
import { db } from '@/lib/db'

// Cache query to deduplicate across generateStaticParams and page render
export const getProjectBySlug = cache(async (slug: string) => {
  return await db.project.findUnique({ where: { slug } })
})

// Generate static paths at build time
export async function generateStaticParams() {
  const projects = await db.project.findMany({
    select: { slug: true },
  })
  return projects.map((p) => ({ slug: p.slug }))
}

// Generate metadata for SEO
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const project = await getProjectBySlug(params.slug)
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [{ url: project.image || '/og-default.png' }],
    },
  }
}

// Page component
export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const project = await getProjectBySlug(params.slug)
  return <ProjectDetail project={project} />
}

// Enable ISR with 1-hour revalidation
export const revalidate = 3600
```

### Pattern 3: Client-Side Filtering with Server-Rendered Initial State
**What:** Render all projects server-side, filter client-side for instant UX
**When to use:** Project category filtering, skill grouping
**Example:**
```typescript
// app/(public)/projects/page.tsx - Server Component
import { getProjects } from '@/lib/queries/projects'
import { ProjectFilters } from '@/components/project-filters'

export default async function ProjectsPage() {
  const projects = await getProjects()
  const categories = [...new Set(projects.flatMap(p => p.tags))]

  return (
    <>
      <h1>Projects</h1>
      {/* Pass server data to client component */}
      <ProjectFilters projects={projects} categories={categories} />
    </>
  )
}

// components/project-filters.tsx - Client Component
'use client'
import { useState } from 'react'

export function ProjectFilters({ projects, categories }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = activeCategory
    ? projects.filter(p => p.tags.includes(activeCategory))
    : projects

  return (
    <>
      <div className="flex gap-2">
        <button onClick={() => setActiveCategory(null)}>All</button>
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>
      <ProjectGrid projects={filtered} />
    </>
  )
}
```

### Pattern 4: Server Actions with Zod Validation
**What:** Form submission with server-side validation, progressive enhancement
**When to use:** Contact form, any user input requiring validation
**Example:**
```typescript
// app/actions/contact.ts
'use server'
import { z } from 'zod'
import { Resend } from 'resend'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export async function submitContactForm(prevState: any, formData: FormData) {
  // Validate
  const validatedFields = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Validation failed. Please check your inputs.',
    }
  }

  // Send email
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    await resend.emails.send({
      from: 'contact@yourdomain.com',
      to: 'your-email@example.com',
      subject: validatedFields.data.subject,
      text: `From: ${validatedFields.data.name} (${validatedFields.data.email})\n\n${validatedFields.data.message}`,
    })
    return { success: true, message: 'Message sent successfully!' }
  } catch (error) {
    return { success: false, message: 'Failed to send message. Please try again.' }
  }
}

// app/(public)/contact/page.tsx
'use client'
import { useActionState } from 'react'
import { submitContactForm } from '@/app/actions/contact'

export default function ContactPage() {
  const [state, formAction, pending] = useActionState(submitContactForm, null)

  return (
    <form action={formAction}>
      <input type="text" name="name" required />
      {state?.errors?.name && <p>{state.errors.name}</p>}

      <input type="email" name="email" required />
      {state?.errors?.email && <p>{state.errors.email}</p>}

      <input type="text" name="subject" required />
      {state?.errors?.subject && <p>{state.errors.subject}</p>}

      <textarea name="message" required />
      {state?.errors?.message && <p>{state.errors.message}</p>}

      <button disabled={pending}>
        {pending ? 'Sending...' : 'Send Message'}
      </button>

      {state?.message && <p>{state.message}</p>}
    </form>
  )
}
```

### Pattern 5: Scroll Spy with Intersection Observer
**What:** Highlight active sidebar nav item based on scroll position
**When to use:** About page with multiple sections, docs navigation
**Example:**
```typescript
// components/about-sidebar.tsx
'use client'
import { useEffect, useState } from 'react'

export function AboutSidebar({ sections }: { sections: string[] }) {
  const [activeSection, setActiveSection] = useState(sections[0])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: '-20% 0px -80% 0px' } // Trigger when section is 20% from top
    )

    sections.forEach((id) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [sections])

  return (
    <nav className="sticky top-8">
      {sections.map((section) => (
        <a
          key={section}
          href={`#${section}`}
          className={activeSection === section ? 'font-bold' : ''}
        >
          {section}
        </a>
      ))}
    </nav>
  )
}
```

### Pattern 6: Image Optimization for Core Web Vitals
**What:** Use next/image with priority for LCP images, sizes for responsive
**When to use:** All images, especially hero images and featured project cards
**Example:**
```typescript
// Hero image (LCP candidate)
import Image from 'next/image'

<Image
  src="/hero-image.jpg"
  alt="Hero"
  width={1200}
  height={630}
  priority  // Preload, no lazy loading
  sizes="100vw"  // Full viewport width
  className="w-full h-auto"
/>

// Project card images (not LCP)
<Image
  src={project.image}
  alt={project.title}
  width={600}
  height={400}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  className="object-cover"
/>
```

### Anti-Patterns to Avoid
- **Fetching in useEffect** - Use Server Components instead; fetching in useEffect causes waterfalls and poor SEO
- **Client-side only filtering** - Render initial state server-side, enhance with client interactivity
- **Inline Server Actions** - Define actions in separate files for better organization and reusability
- **Missing loading states** - Always provide loading.tsx or Suspense fallbacks for async operations
- **Not using React cache()** - Wrap Prisma queries to deduplicate requests across the render tree
- **priority on all images** - Only use priority for LCP images (usually hero); others should lazy load

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Syntax highlighting | Custom regex parser | Shiki or Prism.js | Language grammars are complex; Shiki uses VSCode's grammar engine |
| Form validation | Manual validation | Zod + Server Actions | Type inference, runtime validation, better DX |
| Email sending | Raw SMTP | Resend or similar | Handles deliverability, SPF/DKIM, retries |
| Image optimization | Manual srcset | next/image | Automatic WebP/AVIF, lazy loading, CLS prevention |
| Dark mode | Custom localStorage | next-themes | Prevents flash, handles SSR/hydration |
| Responsive breakpoints | Custom media queries | Tailwind breakpoints | Consistent system, mobile-first by default |
| Focus management | Manual focus tracking | Browser native + useRef | Accessibility, keyboard nav, screen readers |
| Intersection Observer | Scroll position math | IntersectionObserver API | Performant, handles edge cases |

**Key insight:** Next.js 14 provides most optimizations out of the box. Resist the urge to "optimize" with custom solutions—you'll likely introduce bugs or hurt performance. Trust the framework defaults.

## Common Pitfalls

### Pitfall 1: Server/Client Component Boundary Confusion
**What goes wrong:** Importing server-only code (Prisma, fs) in Client Components causes build errors or bundle bloat
**Why it happens:** Not understanding that "use client" creates a boundary—everything imported becomes client code
**How to avoid:**
- Keep data fetching in Server Components (page.tsx, layout.tsx)
- Pass data as props to Client Components
- Use "server-only" package to prevent accidental imports
- Server Actions can be called from Client Components safely
**Warning signs:** Build errors about Node.js modules, large bundle sizes, database credentials in client bundle

### Pitfall 2: Missing sizes Attribute on next/image
**What goes wrong:** Next.js generates all image sizes but browser downloads largest, hurting LCP
**Why it happens:** Default behavior without sizes is `sizes="100vw"`, which downloads full-width image
**How to avoid:**
- Always set sizes for responsive images: `sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"`
- Use priority only for LCP images (hero, above-fold)
- Test with Lighthouse to verify correct image sizes downloaded
**Warning signs:** Lighthouse flags "Properly size images", slow LCP on mobile

### Pitfall 3: Forgetting generateStaticParams for Dynamic Routes
**What goes wrong:** Dynamic project pages render on-demand instead of at build time, hurting TTFB and SEO
**Why it happens:** Not implementing generateStaticParams means Next.js can't pre-render
**How to avoid:**
- Always add generateStaticParams for dynamic routes with stable content
- Add `export const dynamicParams = false` to return 404 for unknown slugs
- Use ISR with `export const revalidate = 3600` for periodic updates
**Warning signs:** Slow first page load, no static HTML in .next/server/app

### Pitfall 4: No Loading States
**What goes wrong:** Users see blank page during data fetching, poor perceived performance
**Why it happens:** Forgetting loading.tsx or Suspense boundaries
**How to avoid:**
- Add loading.tsx at route level for automatic Suspense boundary
- Wrap slow components in Suspense with skeleton UI
- Use streaming SSR to show content progressively
**Warning signs:** Blank screens during navigation, low user satisfaction

### Pitfall 5: Client-Side Validation Only
**What goes wrong:** Bots submit spam, malicious users bypass validation
**Why it happens:** Assuming client-side checks are sufficient
**How to avoid:**
- Always validate in Server Actions with Zod
- Client-side validation (HTML5, onChange) is UX enhancement only
- Sanitize inputs, check for honeypot fields
**Warning signs:** Spam submissions, security vulnerabilities

### Pitfall 6: Accessibility Afterthought
**What goes wrong:** Fails WCAG 2.2 AA, poor keyboard navigation, screen reader issues
**Why it happens:** Testing only with mouse in Chrome on desktop
**How to avoid:**
- Use semantic HTML (nav, main, section, article)
- Test keyboard navigation (Tab, Enter, Escape)
- Ensure color contrast 4.5:1 for text, 3:1 for UI components
- Add ARIA labels for icon buttons, skip links
- Test with screen reader (NVDA, VoiceOver)
**Warning signs:** Can't navigate with keyboard, low Lighthouse accessibility score

### Pitfall 7: Over-Animating
**What goes wrong:** Animations hurt FID/INP, cause jank, break reduced-motion preference
**Why it happens:** Adding Framer Motion to everything looks cool but tanks performance
**How to avoid:**
- Animate transforms and opacity only (GPU-accelerated)
- Respect `prefers-reduced-motion` media query
- Use will-change sparingly (causes layer creation)
- Lazy load animation library on interaction
**Warning signs:** Janky scrolling, high INP, motion sickness complaints

### Pitfall 8: Not Using React cache() for Database Queries
**What goes wrong:** Same query runs multiple times in a single render (waterfalls)
**Why it happens:** Calling getProjectBySlug in both generateMetadata and page component
**How to avoid:**
- Wrap all Prisma queries with `cache()` from React
- Import from 'react', not 'next/cache' (different APIs)
- Combine with 'server-only' package
**Warning signs:** Duplicate SQL queries in logs, slow page loads

## Code Examples

Verified patterns from official sources:

### Next.js Metadata for SEO
```typescript
// app/(public)/projects/[slug]/page.tsx
import { Metadata } from 'next'

export async function generateMetadata({ params }): Promise<Metadata> {
  const project = await getProjectBySlug(params.slug)

  return {
    title: `${project.title} | Your Portfolio`,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [project.image || '/og-default.png'],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.summary,
      images: [project.image || '/og-default.png'],
    },
  }
}

// Root layout metadata base
export const metadata: Metadata = {
  metadataBase: new URL('https://yourdomain.com'),
  title: {
    default: 'Your Name | Portfolio',
    template: '%s | Your Portfolio',
  },
  description: 'Your portfolio description',
}
```
**Source:** [Next.js generateMetadata docs](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)

### Shiki Syntax Highlighting (Server-Side)
```typescript
// lib/shiki.ts
import { codeToHtml } from 'shiki'

export async function highlightCode(code: string, lang: string) {
  const html = await codeToHtml(code, {
    lang,
    theme: 'github-dark', // or 'github-light' for light mode
  })
  return html
}

// app/(public)/projects/[slug]/page.tsx
export default async function ProjectPage({ params }) {
  const project = await getProjectBySlug(params.slug)

  // Highlight code snippets server-side
  const highlightedCode = project.codeSnippet
    ? await highlightCode(project.codeSnippet, 'typescript')
    : null

  return (
    <article>
      <h1>{project.title}</h1>
      {highlightedCode && (
        <div dangerouslySetInnerHTML={{ __html: highlightedCode }} />
      )}
    </article>
  )
}
```
**Source:** [Shiki documentation](https://shiki.style/)

### Honeypot Spam Protection
```typescript
// app/actions/contact.ts
'use server'

export async function submitContactForm(prevState: any, formData: FormData) {
  // Honeypot field (hidden in UI)
  const honeypot = formData.get('website')
  if (honeypot) {
    // Bot filled honeypot field
    return { success: false, message: 'Spam detected' }
  }

  // Timestamp check (form loaded at least 3 seconds ago)
  const timestamp = formData.get('timestamp')
  const now = Date.now()
  if (timestamp && now - Number(timestamp) < 3000) {
    // Submitted too fast, likely bot
    return { success: false, message: 'Please wait a moment before submitting' }
  }

  // Continue with validation and sending...
}

// app/(public)/contact/page.tsx
'use client'
import { useState, useEffect } from 'react'

export default function ContactPage() {
  const [timestamp, setTimestamp] = useState<number>()

  useEffect(() => {
    setTimestamp(Date.now())
  }, [])

  return (
    <form action={formAction}>
      {/* Honeypot field - hidden with CSS */}
      <input
        type="text"
        name="website"
        className="absolute -left-[9999px]"
        tabIndex={-1}
        autoComplete="off"
      />

      {/* Timestamp */}
      <input type="hidden" name="timestamp" value={timestamp} />

      {/* Rest of form */}
    </form>
  )
}
```
**Source:** [Honeypot spam protection patterns](https://formidableforms.com/defeat-spambots-honeypot-spam-protection/)

### Skeleton Loading with Suspense
```typescript
// app/(public)/projects/loading.tsx - Route-level loading
export default function Loading() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="bg-gray-200 dark:bg-gray-700 h-48 rounded-lg" />
          <div className="mt-2 bg-gray-200 dark:bg-gray-700 h-4 w-3/4 rounded" />
          <div className="mt-2 bg-gray-200 dark:bg-gray-700 h-4 w-1/2 rounded" />
        </div>
      ))}
    </div>
  )
}

// Component-level Suspense
import { Suspense } from 'react'

export default function Page() {
  return (
    <>
      <h1>Projects</h1>
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectList />
      </Suspense>
    </>
  )
}
```
**Source:** [Next.js loading.js docs](https://nextjs.org/docs/app/api-reference/file-conventions/loading)

### ARIA Patterns for Accessibility
```typescript
// components/navigation.tsx
export function Navigation() {
  return (
    <nav aria-label="Main navigation">
      <ul className="flex gap-4">
        <li>
          <Link href="/" className="hover:underline">
            Home
          </Link>
        </li>
        <li>
          <Link href="/projects" className="hover:underline" aria-current="page">
            Projects
          </Link>
        </li>
      </ul>
    </nav>
  )
}

// components/theme-toggle.tsx
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="p-2 rounded-lg"
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

// Skip to main content link
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
>
  Skip to main content
</a>
<main id="main-content">
  {/* Page content */}
</main>
```
**Source:** [MDN React Accessibility](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/React_accessibility)

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pages Router | App Router | Next.js 13 (2022) | Server Components, streaming, better layouts |
| getStaticProps | Server Components | Next.js 13 | Simpler API, co-located with UI |
| custom form state | useActionState | React 19 (2024) | Progressive enhancement, simpler error handling |
| manual metadata | generateMetadata | Next.js 13 | Type-safe, automatic deduplication |
| Layout shifts | next/image | Next.js 10 (2020) | Automatic aspect ratio, CLS prevention |
| react-hook-form + RHF resolver | Server Actions + Zod | Next.js 14 (2023) | Less client JS, works without JS enabled |

**Deprecated/outdated:**
- **getStaticProps/getServerSideProps** - Use Server Components instead (cleaner, less boilerplate)
- **_app.js for persistent layouts** - Use nested layouts in App Router
- **next/legacy/image** - Use next/image (default in Next.js 13+)
- **SWR/React Query for server data** - Use Server Components for initial data, React cache() for deduplication
- **Manual font optimization** - Use next/font for automatic font optimization

## Open Questions

Things that couldn't be fully resolved:

1. **Framer Motion Performance in Next.js App Router**
   - What we know: Framer Motion works with Next.js 14, animations should use transforms/opacity only
   - What's unclear: Best practices for scroll animations with Server Components (when to lazy load library)
   - Recommendation: Start with CSS-only animations (scroll-driven animations API), add Framer Motion only where CSS can't achieve effect. Lazy load on interaction.

2. **React Email vs Plain HTML for Contact Emails**
   - What we know: React Email provides React-based email templates, Resend supports both
   - What's unclear: If overhead of React Email is worth it for simple contact form confirmation
   - Recommendation: Start with plain text/HTML emails for MVP. Add React Email if you need complex templates later.

3. **Optimal ISR Revalidation Time**
   - What we know: Can use time-based (export const revalidate = 3600) or on-demand revalidation
   - What's unclear: Best revalidation interval for portfolio project pages (rarely change)
   - Recommendation: Use 24-hour revalidation (86400) for project pages, or implement on-demand revalidation from admin panel in Phase 3.

## Sources

### Primary (HIGH confidence)
- [Next.js App Router Data Fetching Patterns](https://nextjs.org/docs/app/building-your-application/data-fetching/patterns) - Official docs, verified patterns
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images) - Official docs, Core Web Vitals guidance
- [Next.js Forms Guide](https://nextjs.org/docs/app/guides/forms) - Official docs, Server Actions patterns
- [Next.js generateStaticParams](https://nextjs.org/docs/app/api-reference/functions/generate-static-params) - Official docs, SSG patterns
- [Next.js generateMetadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) - Official docs, SEO/metadata
- [Next.js loading.js](https://nextjs.org/docs/app/api-reference/file-conventions/loading) - Official docs, loading states
- [Tailwind Responsive Design](https://tailwindcss.com/docs/responsive-design) - Official docs, mobile-first approach
- [MDN Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) - Web standard, scroll spy
- [MDN React Accessibility](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/React_accessibility) - Authoritative guide

### Secondary (MEDIUM confidence)
- [Next.js in 2026: The Full Stack React Framework](https://www.nucamp.co/blog/next.js-in-2026-the-full-stack-react-framework) - Current state of ecosystem
- [Optimizing Core Web Vitals in 2024 | Vercel](https://vercel.com/kb/guide/optimizing-core-web-vitals-in-2024) - Official Vercel guidance
- [WCAG 2.2 Complete Guide 2025](https://www.allaccessible.org/blog/wcag-22-complete-guide-2025) - Accessibility standards
- [Handling Forms in Next.js with Server Actions and Zod](https://www.freecodecamp.org/news/handling-forms-nextjs-server-actions-zod/) - Practical patterns
- [Resend with Next.js](https://resend.com/docs/send-with-nextjs) - Official integration guide
- [Builder.io React Intersection Observer](https://www.builder.io/blog/react-intersection-observer) - Practical scroll spy guide
- [Shiki vs Prism.js comparison](https://dbushell.com/2024/03/14/better-syntax-highlighting/) - Performance benchmarks
- [Honeypot Anti-Spam guide](https://formidableforms.com/defeat-spambots-honeypot-spam-protection/) - Spam protection patterns

### Tertiary (LOW confidence - marked for validation)
- Various Medium articles on Server Actions and Zod integration - Patterns need verification in production
- Community blog posts on Framer Motion with App Router - Limited official guidance

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Official Next.js recommendations, proven libraries
- Architecture patterns: HIGH - Official Next.js documentation, verified with WebFetch
- Performance optimization: HIGH - Next.js official docs, Vercel guidance, Web Vitals standards
- Accessibility: MEDIUM - Based on WCAG 2.2 standards, React best practices, needs manual testing
- Syntax highlighting: MEDIUM - Multiple sources agree, Shiki is newer but well-regarded
- Email integration: MEDIUM - Resend is popular but alternatives exist
- Scroll animations: LOW - Framer Motion + App Router combination needs validation

**Research date:** 2026-01-25
**Valid until:** 2026-04-25 (90 days - Next.js ecosystem is stable, quarterly check recommended)
