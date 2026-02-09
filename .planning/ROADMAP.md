# Roadmap: Portfolio Website Redesign

## Overview

Transform the existing React portfolio into a modern Next.js application with professional animations, comprehensive admin CMS, and optimal performance. The journey moves from establishing secure foundations (Next.js setup, authentication, database), through building content display and management capabilities, to adding polish with animations and deployment optimization.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & Security** - Next.js project setup with authentication and database
- [x] **Phase 2: Content Showcase** - Public portfolio pages with all content types
- [x] **Phase 2.1: Playwright MCP Integration (INSERTED)** - Visual UI verification tooling
- [x] **Phase 3: Admin CMS** - Complete content management system for all data types
- [x] **Phase 4: Animations & Polish** - Smooth interactions and professional animations
- [ ] **Phase 5: Deployment & Optimization** - Production deployment with performance tuning

## Phase Details

### Phase 1: Foundation & Security
**Goal**: Secure, working Next.js application with authentication and database ready for content
**Depends on**: Nothing (first phase)
**Requirements**: PERF-05, PERF-06, AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, DATA-01, DATA-02, DATA-03, DATA-04
**Success Criteria** (what must be TRUE):
  1. Next.js 14 application runs locally with App Router
  2. Admin can log in with credentials and access protected /admin routes
  3. Admin can log out from any admin page
  4. Database connection works with Prisma and contains migrated existing data
  5. Dark/light theme toggle works and respects system preference
**Plans**: 5 plans in 4 waves

Plans:
- [x] 01-01-PLAN.md - Initialize Next.js 14.2.x with TypeScript, Tailwind, App Router
- [x] 01-02-PLAN.md - Prisma schema with User, Project, Experience, Skill, About models
- [x] 01-03-PLAN.md - Theme system with next-themes, system preference, smooth transitions
- [x] 01-04-PLAN.md - NextAuth.js authentication with middleware + DAL pattern
- [x] 01-05-PLAN.md - Database seeding and admin dashboard with logout

### Phase 2: Content Showcase
**Goal**: Visitors can view all portfolio content with proper SEO and responsive design
**Depends on**: Phase 1
**Requirements**: PERF-01, PERF-02, PERF-03, PERF-04, PERF-07, CONT-01, CONT-02, CONT-03, CONT-04, CONT-05, CONT-06, CONT-07, CONT-08
**Success Criteria** (what must be TRUE):
  1. Visitor can view homepage with 3-5 featured projects
  2. Visitor can browse all projects and filter by category
  3. Visitor can view individual project details with syntax-highlighted code
  4. Visitor can view about page with bio, skills (organized by category), and experience timeline
  5. Visitor can submit contact form and receive confirmation
  6. Site loads in under 2 seconds on 3G connection
  7. Site works perfectly on mobile (320px), tablet, and desktop (4K)
  8. Site passes WCAG 2.2 AA accessibility (keyboard navigation, screen readers work)
**Plans**: 7 plans in 3 waves

Plans:
- [x] 02-01-PLAN.md - Shared layout foundation (navigation, footer, accessibility)
- [x] 02-02-PLAN.md - Homepage with hero section and featured projects
- [x] 02-03-PLAN.md - Projects listing page with category filtering
- [x] 02-04-PLAN.md - Project detail page with syntax highlighting
- [x] 02-05-PLAN.md - About page with sidebar navigation and scroll spy
- [x] 02-06-PLAN.md - Contact page with form and email delivery
- [x] 02-07-PLAN.md - Accessibility and performance verification

### Phase 2.1: Playwright MCP Integration (INSERTED)
**Goal**: Integrate Playwright MCP to enable Claude to visually verify UI/UX during development
**Depends on**: Phase 2
**Success Criteria** (what must be TRUE):
  1. Playwright MCP server is configured and running
  2. Claude can launch browser and navigate to local dev server
  3. Claude can take screenshots of pages to verify visual implementation
  4. Claude can interact with UI elements (click, type, navigate) for testing
  5. Integration works seamlessly during admin UI development workflow
**Plans**: 1 plan in 1 wave

Plans:
- [x] 02.1-01-PLAN.md - Configure Playwright MCP with Claude Code for visual verification

**Details:**
This phase enables Claude to see and verify the UI/UX being built in real-time. Critical for Admin CMS development (Phase 3) where visual verification of forms, lists, and interactions is essential. Playwright MCP allows Claude to:
- Take screenshots to confirm visual design matches requirements
- Test interactions (form submissions, button clicks, navigation)
- Verify responsive design across viewport sizes
- Catch visual bugs before user testing

### Phase 3: Admin CMS
**Goal**: Admin can manage all portfolio content without touching code
**Depends on**: Phase 2.1
**Requirements**: ADMIN-01, ADMIN-02, ADMIN-03, ADMIN-04, ADMIN-05, ADMIN-06, ADMIN-07, ADMIN-08, ADMIN-09, ADMIN-10, ADMIN-11, ADMIN-12, ADMIN-13, ADMIN-14, ADMIN-15
**Success Criteria** (what must be TRUE):
  1. Admin can access dashboard at /admin with overview statistics
  2. Admin can create, edit, and delete projects with image upload
  3. Admin can create, edit, and delete experience entries
  4. Admin can create, edit, and delete skills
  5. Admin can edit about section content with rich text editor
  6. Admin can save content as draft or publish immediately
  7. Admin sees validation errors when form data is invalid
  8. Changes made in admin panel appear immediately on public pages
**Plans**: 7 plans in 3 waves

Plans:
- [x] 03-01-PLAN.md - Install dependencies, validation schemas, toast notifications
- [x] 03-02-PLAN.md - Projects list with filters, bulk actions, soft delete
- [x] 03-03-PLAN.md - Project create/edit form with image upload
- [x] 03-04-PLAN.md - Experience CRUD (list, create, edit, delete)
- [x] 03-05-PLAN.md - Skills with drag-drop reordering and inline editing
- [x] 03-06-PLAN.md - About section editor with TipTap rich text
- [x] 03-07-PLAN.md - Dashboard enhancement and soft delete purge endpoint

### Phase 4: Animations & Polish
**Goal**: Portfolio feels smooth and professional with delightful interactions
**Depends on**: Phase 3
**Requirements**: ANIM-01, ANIM-02, ANIM-03, ANIM-04, ANIM-05, ANIM-06, ANIM-07, ANIM-08
**Success Criteria** (what must be TRUE):
  1. Page transitions between routes are smooth and cohesive
  2. Interactive elements (buttons, cards, links) have responsive hover effects
  3. Content reveals smoothly as visitor scrolls down pages
  4. Loading states show clear feedback during data operations
  5. Animations remain smooth on mobile devices (no jank)
**Plans**: 5 plans in 3 waves

Plans:
- [x] 04-01-PLAN.md — Animation foundation: deps, hooks, smooth scroll, page transitions
- [x] 04-02-PLAN.md — Hover effects and micro-interactions on all interactive elements
- [x] 04-03-PLAN.md — Scroll reveals, kinetic typography, and parallax depth
- [x] 04-04-PLAN.md — Loading states: skeletons, button spinners, animated feedback
- [x] 04-05-PLAN.md — End-to-end verification and visual checkpoint

### Phase 5: Deployment & Optimization
**Goal**: Portfolio runs in production with optimal performance and reliability
**Depends on**: Phase 4
**Requirements**: DEPLOY-01, DEPLOY-02, DEPLOY-03, DEPLOY-04
**Success Criteria** (what must be TRUE):
  1. Site deploys successfully to Netlify
  2. Lighthouse scores 95+ across all metrics in production
  3. Images load optimized with Sharp processing
  4. Environment variables configured correctly for production
  5. Error boundaries catch and display graceful error messages
  6. Core Web Vitals meet targets (LCP <2.5s, CLS <0.1, FID <100ms)
**Plans**: TBD

Plans:
- [ ] TBD during plan-phase

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 2.1 -> 3 -> 4 -> 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Security | 5/5 | Complete | 2026-01-25 |
| 2. Content Showcase | 7/7 | Complete | 2026-01-26 |
| 2.1 Playwright MCP Integration (INSERTED) | 1/1 | Complete | 2026-01-27 |
| 3. Admin CMS | 7/7 | Complete | 2026-01-28 |
| 4. Animations & Polish | 5/5 | Complete | 2026-02-09 |
| 5. Deployment & Optimization | 0/TBD | Not started | - |

---
*Roadmap created: 2026-01-24*
*Last updated: 2026-02-09 - Phase 4 complete (all animations verified)*
