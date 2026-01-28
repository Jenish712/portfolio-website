# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-01-24)

**Core value:** Visitors experience a polished, modern portfolio with smooth interactions, while the owner can effortlessly update all content through an admin interface.
**Current focus:** Phase 2 - Content Showcase

## Current Position

Phase: 3 of 6 (Admin CMS - In Progress)
Plan: 3 of TBD (Projects CRUD Forms complete)
Status: Phase 3 Plan 03 COMPLETE
Last activity: 2026-01-28 - Completed 03-03-PLAN.md (Projects CRUD Forms)

Progress: [█████░░░░░] 57%

## Performance Metrics

**Velocity:**
- Total plans completed: 19
- Average duration: 6 min
- Total execution time: 2.08 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-foundation-security | 5 | 26 min | 5 min |
| 02-content-showcase | 7 | 50 min | 7 min |
| 02.1-playwright-mcp-integration | 1 | 2 min | 2 min |
| 03-admin-cms | 6 | 46 min | 7.7 min |

**Recent Trend:**
- Last 5 plans: 7min, 8min, 8min, 5min, 15min
- Trend: Strong velocity, React Hook Form integration complete with comprehensive validation

*Updated after each plan completion*

## Accumulated Context

### Roadmap Evolution

- **Phase 2.1 inserted after Phase 2**: Playwright MCP Integration (URGENT)
  - Purpose: Enable Claude to visually verify UI/UX during Admin CMS development
  - Critical for Phase 3 where visual verification of forms, lists, and interactions is essential
  - Allows real-time screenshot capture and interaction testing during development

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

**From 01-01 (Next.js Foundation):**
- Locked Next.js to 14.2.35 for security patch (CVE-2025-29927)
- Locked React to 18.3.0 for Framer Motion compatibility
- Used App Router (not Pages Router) for modern Next.js patterns
- Configured dark mode with 'class' strategy for next-themes compatibility
- Renamed src/ to src-old-cra to preserve reference while preventing Next.js from processing old CRA code

**From 01-02 (Prisma Schema):**
- Using Prisma 7.3.0 with new config pattern (prisma.config.ts instead of url in schema)
- Defined comprehensive schema covering User, About, Social, Skill, Experience, Project models
- Created singleton Prisma client pattern in lib/db.ts to prevent connection exhaustion
- Used Prisma Accelerate connection string format for connection pooling
- Stored nested data (bullets, items, tech, tags) as JSON fields for flexibility
- Added featured boolean to Project model for homepage showcase filtering

**From 01-03 (Theme System):**
- Used next-themes for zero-flash dark mode with system preference detection
- Set disableTransitionOnChange=false to enable smooth 150ms CSS transitions
- Applied global transitions to background-color, border-color, color, fill, stroke
- Used mounted state pattern in ThemeToggle to prevent hydration mismatch

**From 01-04 (NextAuth Authentication with DAL):**
- Used credentials provider instead of OAuth for single-user admin (simpler setup, no external dependencies)
- Implemented DAL pattern from day one for CVE-2025-29927 mitigation (middleware alone is insufficient)
- JWT session strategy with 30-day expiry (no database session storage needed for single user)
- server-only import in DAL prevents accidental client bundling of auth logic
- React cache() for getCurrentUser/verifySession to deduplicate per-request

**From 01-05 (Database Seeding and Admin Dashboard):**
- Downgraded Prisma 7 to Prisma 5 for stable client initialization (Prisma 7 accelerateUrl requirements blocked seed)
- Used tsx for TypeScript seed execution (faster, simpler than ts-node)
- Seed script uses upsert for idempotency (can re-run without duplicates)
- Route groups (auth) and (admin) for layout isolation without affecting URLs
- SessionProvider wraps app in providers.tsx for next-auth/react hooks
- Default admin credentials: admin@portfolio.local / admin123 (MUST change in production)

**From 02-01 (Shared Layout Foundation):**
- Use React cache() from 'react' (not next/cache) for query deduplication
- Database queries in lib/queries/ with React cache() wrapper pattern
- Split client interactivity (NavLinks) from server data fetching (Navigation, Footer)
- Active link styling: text-primary + underline + aria-current="page"
- Monospace font for tech aesthetic on nav links and logo
- Route group (public) for public pages layout isolation

**From 02-02 (Homepage with Hero and Featured Projects):**
- Parallel data fetching with Promise.all for optimal performance
- ProjectCard as reusable component for homepage and projects list
- Featured projects filtered by featured=true AND status='published'
- Graceful empty state handling (message shown, not empty grid)

**From 02-03 (Projects Listing with Filtering):**
- Client-side filtering for instant response (no server round-trip)
- Tag extraction from JSON fields for flexible categorization
- Loading skeleton for Suspense boundaries

**From 02-04 (Project Detail with Syntax Highlighting):**
- Shiki for server-side syntax highlighting (no client bundle impact)
- Static generation with ISR (24-hour revalidation) for performance
- generateMetadata for per-project SEO (title, description, Open Graph)
- notFound() for proper 404 handling of non-existent slugs

**From 02-05 (About Page with Sidebar):**
- IntersectionObserver for scroll spy (native browser API, performant)
- Skills grouped by 'group' field (Frontend, Backend, DevOps, etc.)
- Experience timeline ordered by 'order' field (most recent first)
- Two-column responsive layout (sidebar hidden mobile, sticky desktop)

**From 02-06 (Contact Page with Form):**
- Used Zod for form validation (standard, type-safe validation)
- Resend for email delivery (simple API, good developer experience)
- Honeypot + timestamp for spam protection (lightweight, no CAPTCHA friction)
- Development mode gracefully handles missing RESEND_API_KEY (logs submission, returns mock success)
- useActionState pattern for server actions with form state management
- ARIA attributes for accessibility (aria-describedby, aria-invalid, aria-hidden)

**From 02-07 (Accessibility & Performance Verification):**
- metadataBase for absolute URLs in social sharing
- Comprehensive OpenGraph and Twitter card metadata
- All images have explicit dimensions or sizes prop to prevent CLS
- ARIA labels on icon buttons, form error announcements with role="alert"

**From 03-01 (Admin CMS Foundation):**
- Zod validation schemas usable on both client (React Hook Form) and server (Server Actions)
- Toast notifications styled with theme CSS variables for automatic dark mode support
- 500ms default debounce delay for auto-save (configurable per use case)
- Local HTML sanitization with sanitize-html for TipTap XSS prevention
- Validation schemas export both schema and inferred TypeScript type for reuse
- Toast severity-based durations: 3s success, 5s error, 4s default

**From 03-02 (Projects List with CRUD):**
- Used soft delete (deletedAt timestamp) instead of hard delete for data recovery
- Implemented optimistic UI updates for instant feedback on mutations
- Added project duplication feature for quick template creation
- Used bulk operations with confirmation dialog for mass actions
- Filtered soft-deleted projects at DAL level for consistent data access

**From 03-06 (About Section Editor):**

**From 03-04 (Experience CRUD):**
- Used controlled state instead of react-hook-form to avoid complex type inference issues with zod schema defaults
- Created reusable ArrayField component for managing dynamic string arrays (bullets, items)
- Soft delete pattern with deletedAt timestamp for experience entries
- Controlled form pattern consistent with About form (03-01)

**From 03-07 (Admin Dashboard Enhancement):**
- Enhanced dashboard with detailed stats breakdown (total, published, draft, featured)
- Added recent activity feed with relative timestamps (e.g., "2h ago", "5d ago")
- Implemented automated purge endpoint for 30-day-old soft-deleted records
- Bearer token authentication (CRON_SECRET) for cron job security
- Quick action links for creating new content

**From 03-03 (Projects CRUD Forms):**
- React Hook Form with Zod validation for project create/edit forms
- Auto-slug generation from title on new projects (preserves custom slugs on edit)
- Dynamic array fields (ArrayField component) for tech, tags, highlights
- Drag-and-drop image upload to public/uploads/ with file validation
- Form submission with useTransition for loading states
- Redirect to projects list after successful create/update

- TipTap for WYSIWYG rich text editing with toolbar controls
- Server-side HTML sanitization with whitelist approach (p, strong, em, h2-h3, lists, links, blockquotes)
- Heading levels restricted to h2-h3 (h1 reserved for page titles)
- Safe link transformation (target='_blank' + rel='noopener noreferrer')
- Image upload via URL input (no file upload/cloud storage yet)
- Reusable components: RichTextEditor and ImageUpload

**Earlier decisions:**
- Next.js over Astro: Need full-stack framework with API routes for admin panel, better animation support
- Keep Prisma + PostgreSQL: Already working, proven, no need to migrate data layer
- Single-user admin: Only one person managing content, no collaboration needed
- Framer Motion for animations: Already familiar, excellent React integration, production-ready

### Pending Todos

None yet.

### Blockers/Concerns

**Phase 1 COMPLETE:**
- ✅ CVE-2025-29927 MITIGATED: DAL pattern implemented with verifySession()
- ✅ Prisma 5.22.0 stable (downgraded from 7.3.0 due to client initialization issues)
- ✅ Database seeded with admin user and portfolio content
- ✅ Complete auth flow: login -> admin dashboard -> logout
- ✅ Admin UI with stats display, logout button, theme toggle

**Phase 1 production checklist:**
- [ ] Change admin password from "admin123" to secure password
- [ ] Update admin email from portfolio.local to actual domain
- [ ] Verify social links point to actual GitHub/LinkedIn profiles
- [ ] Review seeded content for accuracy

**Prisma version consideration:**
- Currently on Prisma 5.22.0 (stable, production-ready)
- Prisma 7 upgrade deferred: requires research into accelerateUrl vs regular connection string
- No urgency: Prisma 5 widely used and well-supported

**Phase 2 COMPLETE:**
- ✅ All 7 plans executed successfully
- ✅ Homepage with hero + featured projects (02-02)
- ✅ Projects listing with category filtering (02-03)
- ✅ Project detail pages with Shiki syntax highlighting (02-04)
- ✅ About page with scroll spy sidebar + skills + experience (02-05)
- ✅ Contact page with Zod validation + Resend integration (02-06)
- ✅ Accessibility & performance verified (02-07)
- ✅ SEO metadata comprehensive (OpenGraph, Twitter cards)
- ✅ All automated checks passed (26/26 artifacts verified)
- ✅ Resend email integration with spam protection
- ✅ WCAG 2.2 AA form accessibility

**Phase 2.1 COMPLETE:**
- ✅ Playwright MCP server configured and verified
- ✅ Chromium browser installed (v1.58.0)
- ✅ Screenshot capture and UI interaction working
- ✅ Output directory configured and gitignored
- ✅ Visual verification ready for Phase 3 Admin CMS development

**Phase 3 IN PROGRESS (Admin CMS):**
- ✅ Plan 01 COMPLETE: Foundation infrastructure
- ✅ All CMS dependencies installed (TipTap, dnd-kit, react-hot-toast, react-hook-form)
- ✅ Zod validation schemas for all content types (project, experience, skill, about)
- ✅ Toast notification system integrated into admin layout
- ✅ useDebounce hook ready for auto-save functionality
- ✅ Plan 02 COMPLETE: Projects list with CRUD operations
- ✅ Soft delete implementation (deletedAt field) for data recovery
- ✅ Individual actions: edit, toggle status, duplicate, delete
- ✅ Bulk operations: select all, bulk publish/unpublish, bulk delete
- ✅ Optimistic UI updates with toast notifications
- ✅ Status filtering and project counts
- ✅ Plan 03 COMPLETE: Projects CRUD Forms
- ✅ React Hook Form with Zod validation for comprehensive project forms
- ✅ Auto-slug generation from title (create mode only)
- ✅ Dynamic array fields for tech stack, tags, and highlights
- ✅ Drag-and-drop image upload with file validation (5MB max, JPG/PNG/WebP/GIF)
- ✅ New project page (/admin/projects/new) and edit page (/admin/projects/[id]/edit)
- ✅ Form redirects to projects list after successful save
- ✅ Plan 06 COMPLETE: About section editor
- ✅ TipTap rich text editor with toolbar (bold, italic, headings, lists, quotes)
- ✅ HTML sanitization with whitelist for XSS prevention
- ✅ ImageUpload component (URL-based, reusable)
- ✅ About form with profile fields (name, title, location, email, avatar)
- ✅ Changes reflect on public /about page
- ✅ Plan 04 COMPLETE: Experience CRUD
- ✅ Soft delete with deletedAt timestamp
- ✅ Controlled form state pattern (consistent with About form)
- ✅ Plan 07 COMPLETE: Admin Dashboard Enhancement
- ✅ Detailed stats breakdown (projects, experiences, skills, soft-deleted counts)
- ✅ Recent activity feed across all content types
- ✅ Quick action links for content creation
- ✅ Automated purge endpoint (/api/cron/purge-deleted) with CRON_SECRET auth

**Phase 3 Remaining:**
- Skills editor (sortable list with grouping)
- Social links editor (reorderable list)

**Phase 4 considerations (from research):**
- Animation implementation with App Router may need research-phase if complex issues arise
- Test animations on throttled mobile devices continuously
- Exit animations in App Router are unsupported, design around enter animations

## Session Continuity

Last session: 2026-01-28
Stopped at: Completed Phase 3 Plan 03 (Projects CRUD Forms)
Resume file: None
Next: Continue Phase 3 - remaining admin editors (Skills Management, Social Links)

---
*State initialized: 2026-01-24*
*Last updated: 2026-01-28 after completing Phase 3 Plan 03 (Projects CRUD Forms)*
