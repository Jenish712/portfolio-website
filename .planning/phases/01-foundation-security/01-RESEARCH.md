# Phase 01: Foundation & Security - Research

**Researched:** 2026-01-24
**Domain:** Next.js 14 App Router, NextAuth.js, Prisma/PostgreSQL, Theme System
**Confidence:** HIGH

## Summary

This research covers the technical foundation for building a secure Next.js 14.2.x application with authentication, database integration, and theme support. The standard approach involves:

1. **Next.js 14.2.x** with App Router (locked version due to Framer Motion compatibility)
2. **NextAuth.js (Auth.js)** for credentials-based authentication with session management
3. **Prisma** with PostgreSQL using singleton pattern to prevent connection exhaustion
4. **Data Access Layer (DAL)** pattern as critical security layer (CVE-2025-29927 mitigation)
5. **next-themes** library for dark/light mode with system preference support

The ecosystem has matured significantly around App Router patterns, but requires careful attention to server/client component boundaries, middleware security vulnerabilities, and proper session management. The CVE-2025-29927 vulnerability necessitates defense-in-depth with DAL pattern implementation from day one.

**Primary recommendation:** Implement multi-layered security (middleware + DAL), use Prisma singleton pattern, lock versions at Next.js 14.2.x + React 18.3.0, and leverage next-themes for theme system. Avoid relying solely on middleware for authorization.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 14.2.x | Full-stack React framework | App Router is production-ready, excellent DX, built-in optimizations |
| React | 18.3.0 | UI library | Locked for Framer Motion compatibility; React 19 not yet supported |
| NextAuth.js | 4.x / Auth.js 5.x | Authentication | Most popular Next.js auth solution, tight framework integration |
| Prisma | Latest | Database ORM | Type-safe queries, excellent Next.js integration, migration system |
| PostgreSQL | 14+ | Relational database | Robust, proven, excellent Prisma support |
| next-themes | Latest | Theme management | Zero-flash dark mode, system preference support, 2-line setup |
| bcrypt | Latest | Password hashing | Industry standard for password hashing, 10-12 rounds recommended |
| Sharp | Latest (^0.32 or ^0.33) | Image optimization | Next.js' built-in image optimization requires Sharp for production |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| server-only | Latest | Server-side code isolation | Mark DAL and sensitive code to prevent client bundling |
| Tailwind CSS | Latest | Styling | Already in existing project, pairs well with next-themes |
| @prisma/adapter-pg | Latest | PostgreSQL adapter | Native driver support for Prisma, recommended for Next.js |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| NextAuth.js | Clerk, Auth0, WorkOS | Managed auth services reduce maintenance but add cost and external dependency |
| Prisma | Drizzle ORM, TypeORM | Drizzle is lighter/faster; TypeORM has more features; Prisma has best DX |
| next-themes | Custom CSS variables | Custom solution requires more code but avoids dependency |
| bcrypt | argon2, scrypt | Argon2 is newer/better but bcrypt is proven and widely supported |

**Installation:**
```bash
npm install next@14.2 react@18.3.0 react-dom@18.3.0
npm install next-auth@latest
npm install @prisma/client@latest
npm install next-themes
npm install bcrypt
npm install sharp
npm install server-only

npm install -D prisma
npm install -D @types/bcrypt
```

## Architecture Patterns

### Recommended Project Structure
```
app/
├── (auth)/              # Route group for auth pages
│   ├── login/
│   │   └── page.tsx     # Login page
│   └── layout.tsx       # Auth layout (no sidebar)
├── (admin)/             # Route group for protected admin
│   ├── layout.tsx       # Admin layout (with sidebar, auth check)
│   ├── dashboard/
│   │   └── page.tsx
│   └── projects/
│       └── page.tsx
├── api/
│   └── auth/
│       └── [...nextauth]/
│           └── route.ts # NextAuth route handler
├── layout.tsx           # Root layout (ThemeProvider)
└── page.tsx             # Public home page

lib/
├── auth.ts              # NextAuth configuration & helpers
├── db.ts                # Prisma singleton client
├── dal.ts               # Data Access Layer with authorization
└── actions.ts           # Server Actions

middleware.ts            # First-line auth protection (but not only line)
```

### Pattern 1: Prisma Singleton Pattern
**What:** Prevents multiple PrismaClient instances during development hot-reloading
**When to use:** Always, in every Next.js project using Prisma
**Example:**
```typescript
// lib/db.ts
// Source: https://www.prisma.io/docs/guides/nextjs
import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
```

### Pattern 2: Data Access Layer (DAL) with Authorization
**What:** Centralized data access with built-in authorization checks and DTO pattern
**When to use:** Always, especially for authenticated applications (CVE-2025-29927 mitigation)
**Example:**
```typescript
// lib/dal.ts
// Source: https://nextjs.org/docs/app/guides/data-security
import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { prisma } from './db'

// Cached authentication helper
export const getCurrentUser = cache(async () => {
  const token = cookies().get('AUTH_TOKEN')
  if (!token) return null

  // Validate session - implement with NextAuth
  const session = await getServerSession(authOptions)
  return session?.user ?? null
})

// Example: Protected data access with authorization
export async function getProjectDTO(id: string) {
  const currentUser = await getCurrentUser()

  // Authorization check
  if (!currentUser) {
    throw new Error('Unauthorized')
  }

  const project = await prisma.project.findUnique({
    where: { id }
  })

  if (!project) {
    throw new Error('Project not found')
  }

  // Return minimal DTO, not entire database object
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    // Only include fields that should be exposed
  }
}
```

### Pattern 3: NextAuth.js Configuration with Credentials Provider
**What:** Authentication setup for App Router with session management
**When to use:** All authenticated Next.js applications
**Example:**
```typescript
// lib/auth.ts
// Source: https://next-auth.js.org/configuration/nextjs
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcrypt'
import { prisma } from './db'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (!user || !user.hashedPassword) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
}

// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

### Pattern 4: Multi-Layer Auth Protection
**What:** Defense-in-depth security with middleware + server-side checks
**When to use:** Always for protected routes (never rely on middleware alone)
**Example:**
```typescript
// middleware.ts
// Source: https://authjs.dev/getting-started/session-management/protecting
import { withAuth } from 'next-auth/middleware'

export default withAuth({
  callbacks: {
    authorized: ({ token }) => !!token
  },
})

export const config = {
  matcher: ['/admin/:path*']
}

// app/(admin)/layout.tsx
// CRITICAL: Always verify session server-side too
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export default async function AdminLayout({ children }) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return <div>{children}</div>
}
```

### Pattern 5: Theme System with next-themes
**What:** Dark/light mode with system preference support and no flash
**When to use:** Applications requiring theme support
**Example:**
```typescript
// app/providers.tsx
// Source: https://github.com/pacocoursey/next-themes
'use client'

import { ThemeProvider } from 'next-themes'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false} // Enable smooth transitions
    >
      {children}
    </ThemeProvider>
  )
}

// app/layout.tsx
import { Providers } from './providers'

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

// components/theme-toggle.tsx
'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode
    </button>
  )
}
```

### Anti-Patterns to Avoid
- **Route Handlers from Server Components:** Don't create API routes just to fetch data in Server Components; call database directly
- **Middleware-Only Auth:** Never rely solely on middleware for authorization; always verify session in components/actions
- **Global PrismaClient:** Don't create new PrismaClient() without singleton pattern; causes connection exhaustion
- **Premature 'use client':** Don't add 'use client' everywhere; most components should be Server Components
- **Unvalidated Redirects:** Don't call redirect() inside try/catch blocks; it uses TypeScript's never type
- **Static Route Handlers:** Don't forget GET route handlers are cached by default; opt into dynamic when needed
- **Exposing Full Models:** Never pass entire database objects to Client Components; use DTOs with minimal fields

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Dark/light theme | Custom CSS variable toggling with localStorage | next-themes | Handles system preference, hydration, zero-flash, storage automatically |
| Session management | Custom JWT signing/verification | NextAuth.js session handling | Handles token rotation, expiry, refresh, CSRF protection |
| Password hashing | Custom crypto implementation | bcrypt (10-12 rounds) | Battle-tested, timing-attack resistant, proper salting |
| Database connection pooling | Manual connection management | Prisma singleton pattern | Prevents exhaustion, optimizes for serverless |
| Image optimization | Manual sharp usage | next/image component | Handles responsive images, lazy loading, format conversion automatically |
| Auth middleware | Custom token validation | NextAuth middleware (withAuth) | Handles edge cases, session refresh, proper redirects |
| Data validation | String checking | Zod or Yup schemas | Type-safe validation, better error messages, composable |
| Environment variables | Manual process.env checks | next.config.js + env validation | Type safety, build-time validation, NEXT_PUBLIC_ prefix handling |

**Key insight:** Authentication, session management, and theme systems have numerous edge cases (timing attacks, hydration mismatches, connection pools, security vulnerabilities). Using battle-tested solutions prevents costly rewrites.

## Common Pitfalls

### Pitfall 1: CVE-2025-29927 Middleware Bypass Vulnerability
**What goes wrong:** Attackers bypass authentication by spoofing the `x-middleware-subrequest` header, gaining unauthorized access to protected routes.
**Why it happens:** Next.js versions before 14.2.25 improperly trust this internal header meant to prevent middleware loops.
**How to avoid:**
1. Upgrade to Next.js 14.2.25 or later (CRITICAL)
2. Implement Data Access Layer (DAL) pattern as second line of defense
3. Never rely on middleware alone for authorization
4. Optionally block `x-middleware-subrequest` header at reverse proxy/edge layer
**Warning signs:** Using Next.js 14.x below 14.2.25, only checking auth in middleware, no server-side session verification

**Affected versions:**
- Next.js 12.x: < 12.3.5
- Next.js 13.x: < 13.5.9
- Next.js 14.x: < 14.2.25
- Next.js 15.x: < 15.2.3

### Pitfall 2: Prisma Connection Exhaustion
**What goes wrong:** "Too many database connections" errors during development, serverless function failures in production.
**Why it happens:** Next.js hot-reloading creates new PrismaClient instance on each reload without closing previous connections.
**How to avoid:**
1. Implement singleton pattern using `globalThis` (see Architecture Patterns)
2. Store client in global during development: `if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma`
3. Install Sharp for production: `npm install sharp`
**Warning signs:** Connection errors during development hot-reload, increasing connection count

### Pitfall 3: Theme Hydration Mismatch
**What goes wrong:** Console errors about hydration mismatch, flash of unstyled content (FOUC), theme toggle doesn't render.
**Why it happens:** Server doesn't know user's theme preference; trying to render theme-dependent UI before client mounts.
**How to avoid:**
1. Add `suppressHydrationWarning` to `<html>` tag
2. Use `mounted` state in theme toggle component (see Pattern 5)
3. Return null until client-side mount completes
4. Use next-themes library which handles this automatically
**Warning signs:** Hydration warnings in console, FOUC on page load, theme toggle missing on first render

### Pitfall 4: Server/Client Component Confusion
**What goes wrong:** "You're importing a component that needs X. It only works in a Client Component but none of its parents are marked with 'use client'"
**Why it happens:** Trying to use client-only features (hooks, browser APIs) in Server Components, or misunderstanding component boundaries.
**How to avoid:**
1. Only add 'use client' where necessary (event handlers, hooks, browser APIs)
2. Use composition: Client Components can accept Server Components as children
3. Keep most components as Server Components by default
4. Extract client-only logic to separate components
**Warning signs:** Overuse of 'use client', importing hooks in Server Components, window/localStorage in non-client components

### Pitfall 5: Credentials Provider Security Weaknesses
**What goes wrong:** Password breaches, weak password storage, session hijacking, credential stuffing attacks.
**Why it happens:** Credentials provider gives full control but also full responsibility for security.
**How to avoid:**
1. Use bcrypt with 10-12 salt rounds (balance security/performance)
2. Implement rate limiting on login attempts
3. Use HTTPS only (secure cookies)
4. Set proper cookie flags: HttpOnly, Secure, SameSite
5. Generate strong NEXTAUTH_SECRET: `openssl rand -base64 32`
6. Never log password hashes
7. Consider password strength requirements
**Warning signs:** Storing plain passwords, no rate limiting, weak NEXTAUTH_SECRET, HTTP in production

### Pitfall 6: Forgetting Data Revalidation
**What goes wrong:** After mutations (create, update, delete), cached data doesn't update; users see stale content.
**Why it happens:** Next.js aggressively caches data; mutations don't automatically invalidate cache.
**How to avoid:**
1. Call `revalidatePath('/path')` after mutations in Server Actions
2. Use `revalidateTag('tag')` for more granular cache invalidation
3. Opt into dynamic rendering when needed: `export const dynamic = 'force-dynamic'`
**Warning signs:** CRUD operations succeed but UI doesn't update, data refreshes only on hard reload

### Pitfall 7: Static Route Handlers by Default
**What goes wrong:** GET endpoints return cached data from build time, not current database state.
**Why it happens:** Route Handlers using GET are static by default (like pages), cached during build.
**How to avoid:**
1. Use `export const dynamic = 'force-dynamic'` in route handlers
2. Opt into ISR with `export const revalidate = 60` (seconds)
3. Use POST/PUT/DELETE which are always dynamic
4. Call `revalidatePath()` or `revalidateTag()` to update cache
**Warning signs:** API routes return outdated data, data updates only after deployment

### Pitfall 8: Sharp Missing in Production
**What goes wrong:** Image optimization fails, images don't load, "Sharp is required" errors in production.
**Why it happens:** Sharp is optional dependency; not installed in production builds or can't be resolved in serverless environments.
**How to avoid:**
1. Install Sharp as dependency: `npm install sharp`
2. For Docker: Set `ENV NEXT_SHARP_PATH=/usr/app/node_modules/sharp`
3. For standalone mode: Ensure Sharp is in deployment
4. Verify with `npm ls sharp` before deployment
**Warning signs:** Images work in dev but fail in production, "install sharp" warnings

## Code Examples

Verified patterns from official sources:

### Password Hashing with bcrypt
```typescript
// Source: https://nextjs.org/learn/dashboard-app/adding-authentication
import bcrypt from 'bcrypt'

// Hash password (during user creation)
const saltRounds = 10 // 10-12 recommended
const hashedPassword = await bcrypt.hash(password, saltRounds)

// Verify password (during login)
const isPasswordValid = await bcrypt.compare(
  plainPassword,
  hashedPassword
)
```

### Server Action with Revalidation
```typescript
// Source: https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them
'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/dal'

export async function createProject(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')

  const project = await prisma.project.create({
    data: {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
    }
  })

  // CRITICAL: Revalidate to update cached data
  revalidatePath('/admin/projects')
  return project
}
```

### Protected Server Component
```typescript
// Source: https://next-auth.js.org/tutorials/securing-pages-and-api-routes
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function ProtectedPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return <div>Protected content for {session.user.email}</div>
}
```

### Suspense Boundary Placement
```typescript
// Source: https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them
// ❌ WRONG: Suspense inside async component
export default async function Page() {
  const data = await fetchData()
  return (
    <Suspense fallback={<Loading />}>
      <Component data={data} />
    </Suspense>
  )
}

// ✅ CORRECT: Suspense above async component
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <AsyncComponent />
    </Suspense>
  )
}

async function AsyncComponent() {
  const data = await fetchData()
  return <Component data={data} />
}
```

### Context Provider Setup
```typescript
// Source: https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them
// providers.tsx
'use client'

import { SessionProvider } from 'next-auth/react'

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}

// app/layout.tsx (Server Component)
import { Providers } from './providers'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pages Router | App Router | Next.js 13 (2022), stable in 14 | Server Components default, better data fetching, nested layouts |
| API routes for data | Direct database calls in Server Components | App Router adoption | Fewer network hops, simpler code, better performance |
| getServerSideProps | Server Components + fetch | Next.js 13+ | More granular data fetching, streaming, better caching |
| NextAuth.js | Auth.js (rebranded) | 2023 | Same library, different name, v5 redesign |
| JWT sessions only | Database sessions + JWT | NextAuth v4+ | More control, better for multi-device |
| Manual theme toggling | next-themes | 2020+ | Eliminates hydration issues, automatic system preference |
| Squoosh for images | Sharp | Next.js 13+ | Better performance, native optimization |
| Middleware for all auth | Middleware + DAL | 2025 (CVE-2025-29927) | Defense-in-depth security, prevents bypass attacks |

**Deprecated/outdated:**
- **Pages Router patterns:** Still supported but App Router is recommended for new projects
- **next/legacy/image:** Replaced by next/image with automatic optimization
- **Squoosh image optimization:** Replaced by Sharp for better performance
- **NextAuth.js name:** Now called Auth.js (same library)
- **Middleware-only authorization:** Vulnerable to CVE-2025-29927; must combine with DAL

## Open Questions

Things that couldn't be fully resolved:

1. **NextAuth.js v4 vs Auth.js v5**
   - What we know: Both versions work with Next.js 14; v5 has better App Router integration
   - What's unclear: Which version is more stable for production use in 2026
   - Recommendation: Use NextAuth.js v4 (more mature) unless v5 features are needed; verify latest docs

2. **Sharp version compatibility**
   - What we know: Both ^0.32 and ^0.33 mentioned in docs; some users report issues with 0.33
   - What's unclear: Which version is most stable for Next.js 14.2.x
   - Recommendation: Start with latest stable (^0.33); downgrade to ^0.32 if build issues occur

3. **Best session strategy (JWT vs database)**
   - What we know: JWT is faster, database sessions more secure and support revocation
   - What's unclear: Performance impact for single-user admin application
   - Recommendation: Use JWT (default) for single-user simplicity; database sessions only if need revocation

4. **Rate limiting implementation**
   - What we know: Should implement on login endpoint to prevent brute force
   - What's unclear: Best library/approach for Next.js 14 App Router (upstash/ratelimit, vercel/edge, custom)
   - Recommendation: Use middleware with simple in-memory tracking for MVP; upgrade to Redis-based (upstash) if needed

## Sources

### Primary (HIGH confidence)
- [Next.js Data Security Guide](https://nextjs.org/docs/app/guides/data-security) - DAL pattern, server-only usage
- [Prisma Next.js Guide](https://www.prisma.io/docs/guides/nextjs) - Singleton pattern, setup
- [next-themes GitHub](https://github.com/pacocoursey/next-themes) - Setup, system preference handling
- [NextAuth.js Next.js Configuration](https://next-auth.js.org/configuration/nextjs) - App Router setup
- [Datadog Security Labs: CVE-2025-29927](https://securitylabs.datadoghq.com/articles/nextjs-middleware-auth-bypass/) - Vulnerability details
- [Vercel: Common Next.js App Router Mistakes](https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them) - Pitfall examples
- [Next.js 14.2 Release](https://nextjs.org/blog/next-14-2) - Version features

### Secondary (MEDIUM confidence)
- [WorkOS: Top 5 Authentication Solutions Next.js 2026](https://workos.com/blog/top-authentication-solutions-nextjs-2026) - Auth landscape
- [Medium: Mastering Next.js App Router Best Practices](https://thiraphat-ps-dev.medium.com/mastering-next-js-app-router-best-practices-for-structuring-your-application-3f8cf0c76580) - Folder structure patterns
- [Medium: Setting up NextAuth.js in Next.js 14](https://medium.com/@rody.gosset/setting-up-nextauth-js-in-a-next-js-14-app-router-project-ec3252dc2780) - Implementation guide
- [DEV Community: Optimizing Connection Pools with PrismaClient Singleton](https://dev.to/_877737de2d34ff8c6265/optimizing-connection-pools-with-prismaclient-singleton-pattern-in-nextjs-3emf) - Connection pooling
- [LogRocket: Password Hashing with bcrypt](https://blog.logrocket.com/password-hashing-node-js-bcrypt/) - bcrypt best practices
- [Jscrambler: Understanding Protected Routes in Next.js 14](https://jscrambler.com/blog/understanding-protected-routes-in-next-js-14) - Auth patterns

### Tertiary (LOW confidence)
- Various Medium articles on Next.js patterns (cross-referenced with official docs)
- GitHub discussions on Framer Motion compatibility (user reports, not official)
- Stack Overflow threads on Prisma connection issues (verified against official docs)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries verified with official documentation and Context7
- Architecture: HIGH - Patterns from official Next.js, Prisma, and NextAuth.js docs
- Pitfalls: HIGH - CVE details from security labs, common mistakes from Vercel blog
- Security: HIGH - DAL pattern from Next.js official guide, CVE from multiple security sources
- Theme system: HIGH - next-themes official documentation and source code

**Research date:** 2026-01-24
**Valid until:** 2026-02-24 (30 days for stable stack; Next.js ecosystem moves quickly but core patterns remain stable)

**Critical Security Note:** CVE-2025-29927 requires immediate attention. Next.js 14.2.25 is minimum safe version. Implement DAL pattern from day one as defense-in-depth strategy.
