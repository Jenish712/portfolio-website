# Architecture Patterns: Next.js Portfolio with Admin CMS

**Domain:** Portfolio website with single-user admin CMS
**Researched:** 2026-01-24
**Confidence:** HIGH

## Executive Summary

Modern Next.js portfolio sites with admin CMS follow a **server-first architecture** using App Router, with clear separation between public and admin routes, server-side data fetching by default, and client components only for interactivity. The architecture emphasizes:

- **Route groups** for logical separation without URL pollution
- **Server Components by default** with Client Components for animations/forms
- **Singleton Prisma client** to avoid connection exhaustion
- **NextAuth.js + Middleware** for admin route protection
- **Server Actions** for mutations with automatic revalidation

This pattern delivers optimal performance (Server Components reduce JS bundle by ~70%), excellent DX (colocation, type safety), and natural security boundaries (database access only in Server Components).

---

## Recommended Architecture

### High-Level Structure

```
Next.js App Router (Server-First)
│
├── Public Routes (/)
│   ├── Server Components (data fetching, rendering)
│   ├── Client Components (animations, interactions)
│   └── Static Assets (images, fonts)
│
├── Admin Routes (/admin)
│   ├── Protected by Middleware
│   ├── Server Components (CRUD operations)
│   ├── Server Actions (mutations)
│   └── Client Components (forms, UI interactions)
│
├── API Layer
│   ├── Prisma Client (singleton pattern)
│   ├── Database queries in Server Components
│   └── Route Handlers for external integrations
│
└── Authentication Layer
    ├── NextAuth.js (credentials provider)
    ├── Middleware (route protection)
    └── Session management
```

### Data Flow

```
User Request
    ↓
Middleware (auth check for /admin routes)
    ↓
Layout (Server Component - shared shell)
    ↓
Page (Server Component - data fetching)
    ↓
┌──────────────────────┬─────────────────────┐
│                      │                     │
Server Components      Client Components
(Prisma queries)       ('use client')
│                      │
├─ Fetch data          ├─ Animations
├─ Render content      ├─ Form interactions
└─ Pass to Client      └─ Event handlers
    ↓                      ↓
    HTML streamed to browser
                ↓
    Client-side hydration (minimal JS)
                ↓
    Interactive UI
```

**Mutation Flow (Admin):**

```
User submits form (Client Component)
    ↓
Server Action ('use server')
    ↓
Prisma mutation (database update)
    ↓
revalidatePath() or revalidateTag()
    ↓
Cache invalidation
    ↓
UI re-renders with fresh data
```

---

## Component Boundaries

### 1. Public Layer

| Component | Responsibility | Type | Communicates With |
|-----------|---------------|------|-------------------|
| **Layout** | Site shell, navigation, footer | Server | All pages |
| **Page (/)** | Homepage, hero, featured projects | Server | Prisma (projects), Client animations |
| **Page (/projects)** | Project listing, filtering | Server | Prisma (projects), Client animations |
| **Page (/projects/[slug])** | Individual project detail | Server | Prisma (project by slug), Client gallery |
| **Page (/about)** | About section, skills, experience | Server | Prisma (about, skills, experience), Client animations |
| **Page (/contact)** | Contact form | Server | Client form component, email service |
| **Client Components** | Animations, carousels, modals | Client | User interactions only |

### 2. Admin Layer

| Component | Responsibility | Type | Communicates With |
|-----------|---------------|------|-------------------|
| **Middleware** | Auth check, redirect unauthenticated | Edge | NextAuth session |
| **Layout (/admin)** | Admin shell, sidebar, logout | Server | NextAuth (session), Client UI |
| **Page (/admin/login)** | Login form | Server | Server Action (authenticate), NextAuth |
| **Page (/admin/dashboard)** | Admin overview, stats | Server | Prisma (aggregates), Client charts |
| **Page (/admin/projects)** | Project CRUD list | Server | Prisma (projects), Client table |
| **Page (/admin/projects/new)** | Create project form | Server | Server Action (create), Client form |
| **Page (/admin/projects/[id])** | Edit project form | Server | Server Action (update), Prisma, Client form |
| **Page (/admin/experience)** | Experience CRUD | Server | Server Actions, Prisma, Client forms |
| **Page (/admin/skills)** | Skills CRUD | Server | Server Actions, Prisma, Client forms |
| **Page (/admin/about)** | About section editor | Server | Server Action (update), Client rich text editor |
| **Server Actions** | Mutations, revalidation | Server | Prisma, NextAuth (user validation) |

### 3. Data Access Layer

| Component | Responsibility | Location | Used By |
|-----------|---------------|----------|---------|
| **Prisma Client** | Database queries, singleton pattern | `lib/prisma.ts` | Server Components, Server Actions |
| **Data Queries** | Reusable query functions | `lib/data.ts` or `lib/queries/` | Server Components |
| **Validation** | Zod schemas for input validation | `lib/validations/` | Server Actions |
| **Types** | TypeScript types from Prisma | `@prisma/client` | All components |

### 4. Authentication Layer

| Component | Responsibility | Location | Used By |
|-----------|---------------|----------|---------|
| **auth.config.ts** | NextAuth config, authorized callback | Root | auth.ts, middleware.ts |
| **auth.ts** | Auth logic, credentials provider | Root | Server Actions, Components |
| **middleware.ts** | Route protection, redirects | Root | All /admin routes |
| **Server Action** | Login/logout handlers | `app/lib/actions.ts` | Login form |

### 5. Animation Layer

| Component | Responsibility | Type | Used By |
|-----------|---------------|------|---------|
| **template.tsx** | Page transition animations | Client | All routes (recommended pattern) |
| **Animated wrappers** | Scroll animations, hover effects | Client | Public pages |
| **Motion components** | Individual animations | Client | Buttons, cards, images |

**Note:** All Framer Motion components must be Client Components (`'use client'`). Use template.tsx for page transitions (re-renders on navigation) or create dedicated client wrapper components.

---

## File System Structure

### Recommended App Router Organization

```
portfolio-website/
├── app/                          # Next.js App Router
│   ├── (public)/                 # Route group: public routes
│   │   ├── layout.tsx            # Public layout (nav, footer) - SERVER
│   │   ├── template.tsx          # Page transitions - CLIENT
│   │   ├── page.tsx              # Homepage - SERVER
│   │   ├── projects/
│   │   │   ├── page.tsx          # Projects list - SERVER
│   │   │   └── [slug]/
│   │   │       └── page.tsx      # Project detail - SERVER
│   │   ├── about/
│   │   │   └── page.tsx          # About page - SERVER
│   │   └── contact/
│   │       └── page.tsx          # Contact page - SERVER
│   │
│   ├── admin/                    # Admin routes (no route group)
│   │   ├── layout.tsx            # Admin layout (sidebar, auth check) - SERVER
│   │   ├── login/
│   │   │   └── page.tsx          # Login page - SERVER
│   │   ├── dashboard/
│   │   │   └── page.tsx          # Dashboard - SERVER
│   │   ├── projects/
│   │   │   ├── page.tsx          # Projects CRUD list - SERVER
│   │   │   ├── new/
│   │   │   │   └── page.tsx      # Create project - SERVER
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Edit project - SERVER
│   │   ├── experience/
│   │   │   └── page.tsx          # Experience CRUD - SERVER
│   │   ├── skills/
│   │   │   └── page.tsx          # Skills CRUD - SERVER
│   │   └── about/
│   │       └── page.tsx          # About editor - SERVER
│   │
│   ├── api/                      # API routes (if needed)
│   │   └── contact/
│   │       └── route.ts          # Contact form handler
│   │
│   └── _components/              # Shared components (private folder)
│       ├── ui/                   # Reusable UI components
│       ├── animations/           # Animation wrappers - CLIENT
│       └── forms/                # Form components - CLIENT
│
├── lib/                          # Utilities and core logic
│   ├── prisma.ts                 # Prisma client singleton
│   ├── data.ts                   # Data fetching functions
│   ├── actions.ts                # Server Actions
│   ├── validations/              # Zod schemas
│   │   ├── project.ts
│   │   ├── experience.ts
│   │   └── skills.ts
│   └── utils.ts                  # Helper functions
│
├── prisma/                       # Database
│   ├── schema.prisma
│   └── migrations/
│
├── public/                       # Static assets
│   ├── images/
│   └── fonts/
│
├── auth.config.ts                # NextAuth config
├── auth.ts                       # NextAuth setup
├── middleware.ts                 # Route protection
└── next.config.js                # Next.js config
```

### Key Organization Principles

1. **Route Groups with Parentheses**: `(public)` groups routes logically without adding `/public` to URLs
2. **Private Folders with Underscore**: `_components` excluded from routing
3. **Colocation**: Keep route-specific components near their pages
4. **Server by Default**: All components are Server Components unless marked `'use client'`
5. **Admin Separate**: `/admin` routes clearly separated, easy to protect with middleware

---

## Patterns to Follow

### Pattern 1: Prisma Client Singleton

**What:** Create a single Prisma Client instance to avoid connection exhaustion during hot reload.

**When:** Always, in any Next.js project using Prisma.

**Why:** Next.js development hot reload creates new module instances, which would create multiple Prisma Clients and exhaust database connections.

**Implementation:**

```typescript
// lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

**Usage:**

```typescript
// app/projects/page.tsx (Server Component)
import { prisma } from '@/lib/prisma';

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    where: { status: 'published' },
    orderBy: { createdAt: 'desc' }
  });

  return <ProjectsList projects={projects} />;
}
```

**Sources:**
- [Prisma with Next.js Guide](https://www.prisma.io/docs/guides/nextjs) - HIGH confidence

---

### Pattern 2: Server Actions for Mutations

**What:** Use Server Actions with `'use server'` directive for all data mutations (create, update, delete).

**When:** Any form submission or data mutation in the admin panel.

**Why:**
- Automatic form handling without API routes
- Built-in revalidation (`revalidatePath`)
- Type-safe with TypeScript
- Progressive enhancement

**Implementation:**

```typescript
// lib/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const projectSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  // ... other fields
});

export async function createProject(formData: FormData) {
  // 1. Validate input
  const validatedFields = projectSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug'),
    description: formData.get('description'),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  // 2. Mutate database
  try {
    await prisma.project.create({
      data: validatedFields.data
    });
  } catch (error) {
    return { error: 'Failed to create project' };
  }

  // 3. Revalidate cache and redirect
  revalidatePath('/admin/projects');
  revalidatePath('/projects');
  redirect('/admin/projects');
}
```

**Usage in form:**

```typescript
// app/admin/projects/new/page.tsx
'use client';

import { createProject } from '@/lib/actions';
import { useActionState } from 'react';

export default function NewProjectForm() {
  const [state, formAction] = useActionState(createProject, null);

  return (
    <form action={formAction}>
      <input type="text" name="title" required />
      <input type="text" name="slug" required />
      <textarea name="description" />
      {state?.errors?.title && <p>{state.errors.title}</p>}
      <button type="submit">Create Project</button>
    </form>
  );
}
```

**Sources:**
- [Next.js Updating Data](https://nextjs.org/docs/app/getting-started/updating-data) - HIGH confidence
- [Next.js Dashboard Tutorial - Authentication](https://nextjs.org/learn/dashboard-app/adding-authentication) - HIGH confidence

---

### Pattern 3: Authentication with NextAuth.js + Middleware

**What:** Use NextAuth.js v5 (beta) with credentials provider and middleware for route protection.

**When:** Protecting admin routes from unauthenticated access.

**Why:**
- Industry standard for Next.js authentication
- Automatic session management and cookies
- Middleware runs at edge before page renders
- Works seamlessly with Server Components

**Implementation:**

```typescript
// auth.config.ts
import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  pages: {
    signIn: '/admin/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith('/admin');
      const isOnLogin = nextUrl.pathname === '/admin/login';

      if (isOnAdmin && !isOnLogin) {
        return isLoggedIn; // Redirect to login if not logged in
      } else if (isLoggedIn && isOnLogin) {
        return Response.redirect(new URL('/admin/dashboard', nextUrl));
      }
      return true;
    },
  },
  providers: [], // Configured in auth.ts
} satisfies NextAuthConfig;
```

```typescript
// auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import bcrypt from 'bcrypt';
import { z } from 'zod';

async function getUser(email: string) {
  // For single-user admin, could be hardcoded or in DB
  const user = await prisma.user.findUnique({ where: { email } });
  return user;
}

export const { auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;
          const user = await getUser(email);
          if (!user) return null;

          const passwordsMatch = await bcrypt.compare(password, user.password);
          if (passwordsMatch) return user;
        }

        return null;
      },
    }),
  ],
});
```

```typescript
// middleware.ts
import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
```

**Login Server Action:**

```typescript
// lib/actions.ts
'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}
```

**Sources:**
- [Next.js Authentication Tutorial](https://nextjs.org/learn/dashboard-app/adding-authentication) - HIGH confidence
- [Clerk Complete Authentication Guide](https://clerk.com/articles/complete-authentication-guide-for-nextjs-app-router) - MEDIUM confidence

---

### Pattern 4: Page Transitions with template.tsx

**What:** Use `template.tsx` for page transition animations with Framer Motion.

**When:** Want smooth animations between page navigations.

**Why:**
- `template.tsx` re-renders on navigation (unlike `layout.tsx`)
- Automatically wraps all pages in the route segment
- Works with Framer Motion's AnimatePresence

**Implementation:**

```typescript
// app/(public)/template.tsx
'use client';

import { motion } from 'framer-motion';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}
```

**Alternative: Per-route transitions:**

```typescript
// app/_components/animations/PageWrapper.tsx
'use client';

import { motion } from 'framer-motion';

export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
}

// In page.tsx (Server Component)
import { PageWrapper } from '@/app/_components/animations/PageWrapper';

export default function ProjectsPage() {
  return (
    <PageWrapper>
      <h1>Projects</h1>
      {/* ... */}
    </PageWrapper>
  );
}
```

**Sources:**
- [Next.js Framer Motion Page Transitions](https://www.imcorfitz.com/posts/adding-framer-motion-page-transitions-to-next-js-app-router) - MEDIUM confidence
- [Page Transitions Next.js 14 App Router](https://dev.to/abdur_rakibrony_97cea0e9/page-transition-in-nextjs-14-app-router-using-framer-motion-2he7) - MEDIUM confidence

---

### Pattern 5: Server + Client Component Composition

**What:** Render data in Server Components, pass to Client Components for interactivity.

**When:** Always. Default to Server Components, only use Client Components when needed.

**Why:**
- Reduces JavaScript bundle size (~70% reduction typical)
- Better performance (server-side rendering)
- Direct database access in Server Components
- Client Components only where interactivity needed

**Implementation:**

```typescript
// app/projects/page.tsx (Server Component)
import { prisma } from '@/lib/prisma';
import { ProjectCard } from '@/app/_components/ProjectCard';

export default async function ProjectsPage() {
  // Fetch data directly in Server Component
  const projects = await prisma.project.findMany({
    where: { status: 'published' },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <h1>Projects</h1>
      <div className="grid">
        {projects.map(project => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}
```

```typescript
// app/_components/ProjectCard.tsx (Client Component)
'use client';

import { motion } from 'framer-motion';
import { Project } from '@prisma/client';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="card"
    >
      <h3>{project.title}</h3>
      <p>{project.description}</p>
    </motion.div>
  );
}
```

**When to use Client Components:**
- Event listeners (`onClick`, `onChange`, etc.)
- Hooks (`useState`, `useEffect`, `useReducer`, etc.)
- Browser APIs (localStorage, window, etc.)
- Animations (Framer Motion, GSAP, etc.)
- Forms with real-time validation

**When to use Server Components:**
- Fetching data
- Accessing backend resources directly
- Keeping sensitive information on server (API keys, tokens)
- Reducing client-side JavaScript

**Sources:**
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) - HIGH confidence
- [Next.js in 2026 Guide](https://www.nucamp.co/blog/next.js-in-2026-the-full-stack-react-framework-that-dominates-the-industry) - MEDIUM confidence

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: API Routes for Every Mutation

**What:** Creating separate API routes (`/api/projects`, `/api/projects/[id]`) for CRUD operations.

**Why bad:**
- Unnecessary abstraction with Server Actions available
- Requires client-side fetch calls
- More code to maintain
- Loses type safety between client and server

**Instead:** Use Server Actions directly. Only use Route Handlers for:
- Webhooks from external services
- Non-Next.js clients consuming your API
- File uploads with special handling

```typescript
// ❌ BAD: API route + client fetch
// app/api/projects/route.ts
export async function POST(request: Request) {
  const body = await request.json();
  const project = await prisma.project.create({ data: body });
  return Response.json(project);
}

// Client component
async function handleSubmit(data) {
  const res = await fetch('/api/projects', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

// ✅ GOOD: Server Action
// lib/actions.ts
'use server';
export async function createProject(formData: FormData) {
  await prisma.project.create({ data: { /* ... */ } });
  revalidatePath('/projects');
}

// Client component
<form action={createProject}>
```

---

### Anti-Pattern 2: Multiple Prisma Client Instances

**What:** Importing and creating new PrismaClient instances in multiple files.

**Why bad:**
- Exhausts database connection pool
- Connection errors in development
- Performance degradation

**Instead:** Always use singleton pattern from `lib/prisma.ts`.

```typescript
// ❌ BAD: Creating new client each time
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// ✅ GOOD: Import singleton
import { prisma } from '@/lib/prisma';
```

**Sources:**
- [Prisma Next.js Guide](https://www.prisma.io/docs/guides/nextjs) - HIGH confidence

---

### Anti-Pattern 3: Client Components for Data Fetching

**What:** Using `useEffect` in Client Components to fetch data via API routes.

**Why bad:**
- Extra network round-trip (client → server → database)
- Loading states and error handling complexity
- SEO issues (content not in initial HTML)
- Waterfall requests

**Instead:** Fetch data in Server Components directly.

```typescript
// ❌ BAD: Client-side data fetching
'use client';
export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(setProjects);
  }, []);

  return <div>{/* ... */}</div>;
}

// ✅ GOOD: Server Component data fetching
import { prisma } from '@/lib/prisma';

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany();
  return <ProjectsList projects={projects} />;
}
```

**Sources:**
- [Next.js Server Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) - HIGH confidence

---

### Anti-Pattern 4: Nested 'use client' Boundaries

**What:** Marking parent components as Client Components when only children need interactivity.

**Why bad:**
- Forces entire component tree to be client-side
- Increases JavaScript bundle size
- Loses Server Component benefits

**Instead:** Keep Server Components as high up the tree as possible, use Client Components as leaves.

```typescript
// ❌ BAD: Entire page is Client Component
'use client';
export default function ProjectsPage() {
  const [filter, setFilter] = useState('all');

  return (
    <div>
      <button onClick={() => setFilter('web')}>Web</button>
      <ProjectsList filter={filter} />
    </div>
  );
}

// ✅ GOOD: Only interactive parts are Client
// page.tsx (Server Component)
import { prisma } from '@/lib/prisma';
import { FilterableProjects } from './FilterableProjects';

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany();
  return <FilterableProjects projects={projects} />;
}

// FilterableProjects.tsx (Client Component)
'use client';
export function FilterableProjects({ projects }) {
  const [filter, setFilter] = useState('all');
  return (
    <>
      <button onClick={() => setFilter('web')}>Web</button>
      <div>{/* filtered projects */}</div>
    </>
  );
}
```

---

### Anti-Pattern 5: Ignoring Revalidation After Mutations

**What:** Mutating data without calling `revalidatePath` or `revalidateTag`.

**Why bad:**
- Stale data shown to users
- Requires manual page refresh
- Poor UX

**Instead:** Always revalidate affected paths after mutations.

```typescript
// ❌ BAD: No revalidation
export async function createProject(data) {
  await prisma.project.create({ data });
  redirect('/admin/projects');
}

// ✅ GOOD: Revalidate before redirect
export async function createProject(data) {
  await prisma.project.create({ data });
  revalidatePath('/admin/projects'); // Admin list
  revalidatePath('/projects');       // Public list
  redirect('/admin/projects');
}
```

---

## Build Order & Dependencies

### Phase 1: Foundation (No dependencies)

**What to build:**
1. Next.js project initialization
2. Prisma schema and database connection
3. Basic project structure (folders, route groups)
4. Tailwind CSS configuration

**Why first:**
- Foundational setup required for all other work
- Database schema defines data structures
- Project structure guides all development

**Components:**
- `lib/prisma.ts` - Database client
- `prisma/schema.prisma` - Data models
- `app/(public)/layout.tsx` - Public shell
- `app/admin/layout.tsx` - Admin shell (skeleton)

**Verification:**
- `npm run dev` starts successfully
- Prisma can connect to database
- Routes render basic HTML

---

### Phase 2: Authentication (Depends on: Foundation)

**What to build:**
1. NextAuth.js configuration
2. Middleware for route protection
3. Login page and form
4. Server Actions for authentication
5. Admin user in database

**Why second:**
- Protects admin routes from start
- Required before building admin features
- Simple to add early (harder to retrofit)

**Components:**
- `auth.config.ts` - Auth configuration
- `auth.ts` - NextAuth setup
- `middleware.ts` - Route protection
- `app/admin/login/page.tsx` - Login page
- `lib/actions.ts` - Auth Server Actions

**Verification:**
- Can log in with credentials
- `/admin/*` routes redirect to login when not authenticated
- Logged-in users can access admin
- Logout works

---

### Phase 3: Public Pages (Depends on: Foundation, Authentication)

**What to build:**
1. Server Components for public pages
2. Data fetching functions
3. Basic layouts and content
4. Static asset setup

**Why third:**
- Validates database schema works
- Provides visible progress
- Can develop without admin panel initially

**Components:**
- `app/(public)/page.tsx` - Homepage
- `app/(public)/projects/page.tsx` - Projects list
- `app/(public)/projects/[slug]/page.tsx` - Project detail
- `app/(public)/about/page.tsx` - About page
- `app/(public)/contact/page.tsx` - Contact page
- `lib/data.ts` - Query functions

**Verification:**
- All public routes render
- Data displays from database
- SEO meta tags present
- Responsive on mobile/desktop

---

### Phase 4: Admin CRUD (Depends on: Foundation, Authentication, Public Pages)

**What to build:**
1. Admin pages for each content type
2. Server Actions for mutations
3. Form components (Client Components)
4. Validation schemas

**Why fourth:**
- Depends on auth being in place
- Public pages define what data is needed
- Core functionality for CMS

**Components:**
- `app/admin/dashboard/page.tsx` - Dashboard
- `app/admin/projects/page.tsx` - Projects list
- `app/admin/projects/new/page.tsx` - Create project
- `app/admin/projects/[id]/page.tsx` - Edit project
- `app/admin/experience/page.tsx` - Experience CRUD
- `app/admin/skills/page.tsx` - Skills CRUD
- `app/admin/about/page.tsx` - About editor
- `lib/actions.ts` - CRUD Server Actions
- `lib/validations/` - Zod schemas

**Verification:**
- Can create, read, update, delete projects
- Can manage experience entries
- Can manage skills
- Can edit about section
- Changes reflect immediately on public pages

---

### Phase 5: Animations (Depends on: Public Pages, Admin CRUD)

**What to build:**
1. Page transition animations
2. Scroll animations
3. Hover effects
4. Loading states
5. Micro-interactions

**Why fifth:**
- Requires existing pages to animate
- Pure enhancement (not blocking functionality)
- Easier to add after structure is solid

**Components:**
- `app/(public)/template.tsx` - Page transitions
- `app/_components/animations/` - Reusable animation wrappers
- Client Components for interactive animations

**Verification:**
- Smooth page transitions
- Elements animate on scroll
- Hover states feel responsive
- No janky animations
- Performance remains good

---

### Phase 6: Polish & Optimization (Depends on: All previous)

**What to build:**
1. Error boundaries
2. Loading states
3. Image optimization
4. SEO meta tags
5. Performance monitoring

**Why last:**
- Requires complete app to optimize
- Final layer of quality
- Can be iterated on

**Components:**
- `app/error.tsx` - Global error boundary
- `app/loading.tsx` - Global loading state
- Route-specific error/loading states
- Metadata configuration

**Verification:**
- Lighthouse score > 90
- Error handling graceful
- Images optimized
- Meta tags complete

---

## Dependency Visualization

```
Phase 1: Foundation
    ↓
Phase 2: Authentication
    ↓
    ├─→ Phase 3: Public Pages ──┐
    │                           ↓
    └─→ Phase 4: Admin CRUD ────┤
                                ↓
                        Phase 5: Animations
                                ↓
                        Phase 6: Polish
```

**Critical Path:** Foundation → Authentication → Admin CRUD → Polish
**Parallel Possible:** Public Pages can be developed alongside Admin CRUD after Authentication is complete

---

## Scalability Considerations

### At Current Scale (Single User, < 1000 visitors/month)

| Concern | Approach |
|---------|----------|
| **Database** | Single PostgreSQL instance, standard Prisma queries |
| **Caching** | Next.js automatic caching with `revalidatePath` |
| **Images** | Next.js Image component with default optimization |
| **Authentication** | NextAuth.js with database sessions |
| **Hosting** | Netlify with serverless functions |

### At Medium Scale (< 10K visitors/month)

| Concern | Approach |
|---------|----------|
| **Database** | Connection pooling (PgBouncer), read replicas if needed |
| **Caching** | Redis for session store, incremental static regeneration |
| **Images** | CDN for static assets (Cloudinary, Vercel Image) |
| **Authentication** | JWT tokens instead of database sessions |
| **Hosting** | Vercel or similar with edge functions |

### At Large Scale (> 100K visitors/month)

| Concern | Approach |
|---------|----------|
| **Database** | Prisma Accelerate for global caching and connection pooling |
| **Caching** | Full CDN caching for public pages, stale-while-revalidate |
| **Images** | Dedicated image CDN with automatic format conversion (WebP, AVIF) |
| **Authentication** | Dedicated auth service (Clerk, Auth0) |
| **Hosting** | Multi-region deployment with edge caching |

**Current architecture supports all scales with minimal changes.**

---

## Technology-Specific Considerations

### Next.js App Router

**Strengths:**
- Server-first architecture (better performance)
- Built-in routing and layouts
- Server Actions eliminate need for API routes
- Automatic code splitting and optimization

**Limitations:**
- Learning curve for Server/Client Component split
- Framer Motion page transitions require workarounds
- Middleware runs on every request (careful with logic)

**Mitigation:**
- Use template.tsx for animations
- Keep middleware logic minimal
- Default to Server Components, opt into Client

---

### Prisma + PostgreSQL

**Strengths:**
- Type-safe database access
- Migrations and schema management
- Excellent DX with Prisma Studio
- Works seamlessly with Server Components

**Limitations:**
- Connection pooling needed at scale
- Cold starts with serverless can be slow
- Schema changes require migrations

**Mitigation:**
- Use singleton pattern to avoid connection exhaustion
- Consider Prisma Accelerate for serverless environments
- Plan schema carefully to minimize migrations

---

### NextAuth.js

**Strengths:**
- Industry standard for Next.js
- Automatic session management
- Works with credentials, OAuth, etc.
- Middleware integration

**Limitations:**
- v5 still in beta (but stable for credentials)
- Session storage options (database vs JWT tradeoff)
- Single-user setup still requires full auth flow

**Mitigation:**
- Use stable v5 beta for App Router
- For single user, can simplify to just credentials provider
- Database sessions fine for low traffic, JWT for scale

---

### Framer Motion

**Strengths:**
- Best-in-class React animations
- Declarative API
- Built-in gesture support
- Production-proven

**Limitations:**
- Only works in Client Components
- Page transitions tricky with App Router
- Bundle size (~60kb gzipped)

**Mitigation:**
- Use template.tsx pattern for page transitions
- Keep animation components separate and lazy-load if needed
- Consider CSS animations for simple cases

---

## Security Considerations

### Authentication
- Use bcrypt for password hashing (minimum 10 rounds)
- Secure session cookies (httpOnly, secure, sameSite)
- CSRF protection via NextAuth.js

### Database
- Prisma prevents SQL injection automatically
- Input validation with Zod before database operations
- Never expose Prisma client to client-side code

### API Routes
- Middleware authenticates before admin routes load
- Server Actions check auth before mutations
- Rate limiting for contact forms

### Environment Variables
- `.env.local` never committed
- Database credentials in environment variables
- Separate dev/prod databases

---

## Monitoring & Debugging

### Development
- Prisma Studio for database inspection
- Next.js dev overlay for errors
- React DevTools for component tree
- Network tab for Server Actions

### Production
- Vercel Analytics for performance
- Error boundaries for graceful failures
- Console logs in Server Components visible in deployment logs
- Uptime monitoring for database connection

---

## Sources

### HIGH Confidence (Official Documentation & Context7)
- [Next.js App Router Project Structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js Authentication Tutorial](https://nextjs.org/learn/dashboard-app/adding-authentication)
- [Next.js Updating Data](https://nextjs.org/docs/app/getting-started/updating-data)
- [Prisma with Next.js Guide](https://www.prisma.io/docs/guides/nextjs)

### MEDIUM Confidence (Authoritative Sources, 2026-dated)
- [Next.js App Router Project Structure Guide](https://makerkit.dev/blog/tutorials/nextjs-app-router-project-structure)
- [Next.js Architecture 2026](https://www.yogijs.tech/blog/nextjs-project-architecture-app-router)
- [Next.js in 2026 Full Stack Framework](https://www.nucamp.co/blog/next.js-in-2026-the-full-stack-react-framework-that-dominates-the-industry)
- [Building Modern Admin Dashboard with Next.js 14, Prisma, NextAuth](https://medium.com/@muhammedbello030/building-a-modern-admin-dashboard-with-next-js-14-prisma-and-nextauth-a75f6643b34c)
- [Complete Authentication Guide for Next.js App Router](https://clerk.com/articles/complete-authentication-guide-for-nextjs-app-router)
- [Next.js Framer Motion Page Transitions](https://www.imcorfitz.com/posts/adding-framer-motion-page-transitions-to-next-js-app-router)

### LOW Confidence (Community Articles, Requires Verification)
- [Next.js folder structure best practices 2026](https://www.codebydeep.com/blog/next-js-folder-structure-best-practices-for-scalable-applications-2026-guide)
- [Page Transition Next.js 14 App Router Framer Motion](https://dev.to/abdur_rakibrony_97cea0e9/page-transition-in-nextjs-14-app-router-using-framer-motion-2he7)

---

## Summary

This architecture provides:

✅ **Clear separation** between public and admin concerns via route groups
✅ **Optimal performance** through Server Components by default
✅ **Type safety** end-to-end with Prisma and TypeScript
✅ **Secure authentication** with NextAuth.js + middleware
✅ **Modern DX** with Server Actions eliminating API boilerplate
✅ **Smooth animations** via Framer Motion in Client Components
✅ **Scalable foundation** that grows from MVP to high-traffic

**Build order:** Foundation → Auth → Public Pages → Admin CRUD → Animations → Polish

**Critical pattern:** Server Components for data, Client Components for interactivity, Server Actions for mutations.
