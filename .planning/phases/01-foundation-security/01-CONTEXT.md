# Phase 1: Foundation & Security - Context

**Gathered:** 2026-01-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Secure, working Next.js application with authentication and database ready for content. This phase establishes the technical foundation — Next.js setup, admin authentication, database integration with Prisma, and theme system. Content features and public pages are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Authentication approach
- Use **NextAuth.js (Auth.js)** library for authentication implementation
- Session storage: **HTTP-only cookies** (server-side session with secure cookie)
- Single admin user with credentials authentication
- Logout button placement, unauthorized access handling, session lifetime, rate limiting, and post-login flow are Claude's discretion

### Database setup
- Continue using Prisma + PostgreSQL (existing stack from project)
- Data migration strategy, schema structure, image storage approach, and connection pattern are Claude's discretion
- Follow STATE.md guidance: consider Prisma singleton pattern to prevent connection exhaustion

### Project structure
- App Router folder organization, API route structure, component organization, and middleware usage are Claude's discretion
- Should implement Data Access Layer (DAL) pattern (per STATE.md CVE-2025-29927 vulnerability concern)
- Lock versions at Next.js 14.2.x + React 18.3.0 until Framer Motion React 19 support

### Theme system
- Theme transition: **Smooth animated transition** between dark/light mode (CSS transitions)
- Theme implementation approach, storage method, and default theme are Claude's discretion
- Must respect system preference and provide manual toggle

### Claude's Discretion
- Login method (email/password vs magic link vs other)
- Unauthorized access handling (redirect vs error page)
- Session duration and expiration strategy
- Rate limiting on login attempts
- Logout button placement in admin UI
- Post-login redirect behavior
- Data migration approach from existing React app
- Prisma schema design (simple vs normalized)
- Image storage strategy (URLs vs filesystem vs external)
- Database connection pattern (singleton recommended)
- App Router folder organization
- API route structure and placement
- Component organization pattern
- Middleware vs component-level auth checks
- Theme library choice (next-themes vs custom vs CSS-only)
- Theme storage method (localStorage vs cookie)
- Default theme (system vs dark vs light)

</decisions>

<specifics>
## Specific Ideas

**Security considerations from research:**
- STATE.md notes CVE-2025-29927 middleware bypass vulnerability requiring Data Access Layer (DAL) pattern from day one
- Lock versions at Next.js 14.2.x + React 18.3.0 until Framer Motion React 19 support confirmed
- Use Prisma singleton pattern to prevent connection exhaustion

**User preferences:**
- Smooth animated transitions for theme switching (not instant)
- HTTP-only cookies for session storage (prioritizing security)
- NextAuth.js for authentication (established library)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation-security*
*Context gathered: 2026-01-24*
