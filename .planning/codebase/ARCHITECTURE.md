# Architecture

**Analysis Date:** 2026-01-24

## Pattern Overview

**Overall:** Client-centric Single Page Application (SPA) with optional backend REST API for project persistence and authentication.

**Key Characteristics:**
- Hash-based client-side routing (no backend routing required)
- Modular React component architecture with Tailwind CSS and class-variance-authority for styling
- Optional dual-layer persistence: localStorage for client-side storage, backend Prisma ORM for persistent database
- Role-based access control (RBAC) for admin operations via JWT tokens
- Animation-first UI using Framer Motion with scroll-triggered reveals
- Responsive design with mobile-first Tailwind approach

## Layers

**Presentation Layer:**
- Purpose: Render UI components and handle user interactions
- Location: `src/components/`, `src/pages/`
- Contains: React components (pages, sections, UI primitives)
- Depends on: Data layer, utilities, styling
- Used by: App.jsx router

**Data Layer:**
- Purpose: Manage project data, profile info, skills, and experience
- Location: `src/data/`
- Contains: Static data files (profile.js, projects.js, skills.js, experience.js, misc.js) and client-side storage management (projects-store.js)
- Depends on: Utilities (api.js for optional backend sync)
- Used by: Components, pages, App.jsx

**Utilities Layer:**
- Purpose: Provide helper functions for routing, API calls, and styling utilities
- Location: `src/utils/`
- Contains: router.js (hash-based navigation), api.js (fetch wrapper for backend), cn.js (Tailwind class merging)
- Depends on: Nothing (pure utility functions)
- Used by: Components, pages, admin interface

**API Layer (Optional):**
- Purpose: Backend REST API for persistent project storage and authentication
- Location: `server/src/`
- Contains: Express.js routes, Prisma ORM models, JWT authentication, Zod validation
- Depends on: Prisma client, Express, JWT, environment variables
- Used by: Frontend admin panel, optional API consumers

## Data Flow

**Homepage Load:**

1. App.jsx initializes with hash route parsing via `useHashRoute()` from `src/utils/router.js`
2. Route resolves to "home" - renders main page sections
3. Data loads from static imports: `PROFILE`, `SKILLS`, `PROJECTS`, `EXPERIENCE` from `src/data/`
4. `getAllProjects()` from `src/data/projects-store.js` merges static projects + localStorage extras + optional API projects
5. Components render with data, animations trigger on scroll via `ScrollReveal` wrapper
6. Theme preference reads from localStorage via `useDarkMode()` hook in App.jsx

**Project Detail Flow:**

1. User clicks project card or navigates to `#/project/{slug}`
2. `useHashRoute()` updates route to `{ name: "project", slug: "{slug}" }`
3. App.jsx renders `<ProjectDetail slug={route.slug} />`
4. ProjectDetail calls `getProjectBySlug(slug)` to fetch from combined projects array
5. Renders project detail with code snippets, gallery, links via ProjectDetail.jsx components

**Admin Edit Flow (with backend):**

1. User navigates to `#/admin` - router resolves to "admin" route
2. Admin.jsx renders login form
3. Admin enters credentials, submits to `api.login(id, pass)` which posts to `{API_URL}/auth/login`
4. Backend validates credentials, returns JWT token
5. Admin stores token in sessionStorage
6. Admin can now create/edit/delete projects:
   - POST to `{API_URL}/projects` creates in backend database
   - Projects also saved to localStorage for offline fallback
   - Published projects fetched and merged into display

**State Management:**

- **Local component state:** Form inputs, UI toggles, loading states managed via `useState` in component instances
- **Browser localStorage:** Admin projects stored in `admin_projects` key (unsecured client-side storage)
- **SessionStorage:** Admin authentication token stored after backend login
- **Framer Motion state:** Animation state tracked internally by motion components
- **Backend database (optional):** Prisma manages PostgreSQL/SQLite persistence; not required for basic portfolio display

## Key Abstractions

**Component Primitives (UI Library):**
- Purpose: Reusable low-level components following shadcn/ui patterns
- Examples: `src/components/ui/button.jsx`, `src/components/ui/card.jsx`, `src/components/ui/input.jsx`
- Pattern: Composition-based, accept `className` props, integrate Tailwind + CVA for variant control

**Styled Section Wrapper:**
- Purpose: Standardize portfolio section presentation (hero, skills, projects, experience, contact)
- Examples: `src/components/ui/section.jsx`
- Pattern: Accepts `id`, `title`, `icon` props; renders semantic `<section>` with consistent styling

**Scroll Animation Wrapper:**
- Purpose: Trigger animations when elements enter viewport
- Examples: `src/components/ui/scroll-reveal.jsx`
- Pattern: Uses Framer Motion `useInView` to animate on scroll with configurable direction, delay, duration

**API Bridge:**
- Purpose: Optional fetch wrapper for backend communication with centralized error handling
- Examples: `src/utils/api.js`
- Pattern: Singleton object with methods for each endpoint (login, list, create, update, delete); throws on non-200 responses

**Project Store:**
- Purpose: Unified project data access combining static, localStorage, and optional API sources
- Examples: `src/data/projects-store.js`
- Pattern: Factory functions (getExtraProjects, addProject, getAllProjects) for data manipulation; localStorage as backing store

**Hash Router:**
- Purpose: Client-side navigation without server routes
- Examples: `src/utils/router.js`
- Pattern: `useHashRoute()` hook returns current route object; `goProject(slug)` helper for navigation

## Entry Points

**Frontend:**
- Location: `src/index.js`
- Triggers: `npm start` (development) or served via build output
- Responsibilities: Bootstrap React app, mount to DOM, import global styles

**App Component:**
- Location: `src/App.jsx`
- Triggers: Rendered by index.js
- Responsibilities: Route resolution, theme management, boot loader logic, main layout (header, main, footer)

**Admin Page:**
- Location: `src/pages/Admin.jsx`
- Triggers: Hash route `#/admin`
- Responsibilities: Login form, project CRUD interface, token management, optional backend sync

**Backend Entry Point:**
- Location: `server/src/index.ts`
- Triggers: `npm start` in server directory
- Responsibilities: Express app initialization, route mounting, static frontend serving (optional), environment loading

**API Routes:**
- Location: `server/src/authRoutes.ts`, `server/src/projects.ts`
- Triggers: HTTP requests to backend endpoints
- Responsibilities: Authentication (POST /auth/login), project CRUD (GET/POST/PUT/DELETE /projects)

## Error Handling

**Strategy:** Try-catch blocks in async operations; error logging to console; user-facing alerts for admin operations.

**Patterns:**

- **Frontend API errors:** `api.js` throws on non-200 responses; Admin.jsx catches with `catch(err)` and shows `alert()` to user
- **Component errors:** No global error boundary implemented; failures in data fetching logged to console, empty state rendered
- **Validation errors:** Backend validates with Zod schemas; returns 400 with error details; frontend Admin panel does basic validation
- **Authentication errors:** Backend returns 401 for invalid/missing tokens; frontend redirects to login screen on auth failure
- **Database errors:** Prisma throws; caught in route handlers; 500 response with generic error message returned to client

## Cross-Cutting Concerns

**Logging:** Console-based logging used for debugging (evident in Projects.jsx with `console.log('[Projects]...')`); production builds should strip these.

**Validation:**
- Frontend: Minimal validation (required input checks in form elements)
- Backend: Zod schemas validate all POST/PUT payloads in `server/src/projects.zod.ts` and auth requests

**Authentication:**
- Frontend: Basic credential comparison in Admin.jsx for local login
- Backend: JWT token verification via `requireAuth()` middleware; tokens extracted from `Authorization: Bearer` header

**Styling:** Tailwind CSS with class-variance-authority for component variants; custom CSS in `src/styles/` for animations (gradient animations, glow effects).

**Theme Management:** LocalStorage persists "dark"/"light" preference; CSS class toggled on `document.documentElement`; Tailwind dark: prefix applies dark mode styles.

---

*Architecture analysis: 2026-01-24*
