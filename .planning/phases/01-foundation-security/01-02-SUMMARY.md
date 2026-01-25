---
phase: 01-foundation-security
plan: 02
subsystem: database
tags: [prisma, postgresql, orm, schema, singleton, prisma-accelerate]

# Dependency graph
requires:
  - phase: 01-01
    provides: Next.js 14.2 foundation with App Router and TypeScript
provides:
  - Comprehensive Prisma schema for all portfolio content types
  - Singleton PrismaClient pattern preventing connection exhaustion
  - PostgreSQL database with 12 tables and proper indexing
  - Type-safe database client with full TypeScript support
affects: [01-04-auth-layer, 01-05-seed-data, 02-admin-cms, 03-portfolio-pages]

# Tech tracking
tech-stack:
  added:
    - "@prisma/client": "^7.3.0"
    - "prisma": "^7.3.0"
    - "dotenv": "^17.2.3" (dev)
  patterns:
    - Prisma singleton pattern in lib/db.ts (prevents connection exhaustion)
    - Prisma 7 config pattern using prisma.config.ts instead of datasource url in schema
    - .env.local override convention for Next.js environment variables

key-files:
  created:
    - prisma/schema.prisma (comprehensive schema with 12 models)
    - lib/db.ts (singleton PrismaClient export)
    - prisma.config.ts (Prisma 7 configuration with dotenv)
    - prisma/migrations/20260125032252_init/migration.sql (initial migration)
  modified:
    - package.json (added Prisma dependencies)
    - .gitignore (added .env, node_modules)

key-decisions:
  - "Used Prisma 7.3.0 with new config pattern (prisma.config.ts) instead of url in schema"
  - "Implemented singleton pattern in lib/db.ts to prevent connection exhaustion during dev hot-reload"
  - "Used Prisma Accelerate connection string format (prisma+postgres://) for connection pooling"
  - "Stored nested data (bullets, items, tech, tags) as JSON fields for flexibility"
  - "Added 'featured' boolean to Project model for homepage showcase filtering"

patterns-established:
  - "Singleton pattern: globalForPrisma stores PrismaClient instance in development to prevent multiple instantiations"
  - "Environment config: Load .env first, then .env.local with override for Next.js convention"
  - "Logging strategy: Query/error/warn logs in dev, only errors in production"

# Metrics
duration: 4min
completed: 2026-01-25
---

# Phase 01 Plan 02: Prisma Schema Summary

**Comprehensive Prisma ORM schema with 12 models covering User, About, Social, Skill, Experience, and Project with relations, using Prisma 7.3.0 singleton pattern**

## Performance

- **Duration:** 4 min
- **Started:** 2026-01-25T03:19:15Z
- **Completed:** 2026-01-25T03:23:38Z
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments
- Prisma schema defines all content models (User, About, Social, Skill, Experience, Project + 6 related models)
- Singleton PrismaClient pattern prevents connection exhaustion during development
- Database migration applied cleanly creating 12 tables with proper indexes and foreign keys
- Prisma client generated with full TypeScript type safety
- Database ready for seeding in Plan 01-05

## Task Commits

Each task was committed atomically:

1. **Task 1: Install Prisma and Configure Client** - `b8232d5` (chore)
2. **Task 2: Define Complete Prisma Schema** - `34b8271` (feat)
3. **Task 3: Generate Client and Run Migration** - `3464dfe` (feat)

## Files Created/Modified

**Created:**
- `prisma/schema.prisma` - Comprehensive schema with User, About, Social, Skill, Experience, Project models and 6 related models (ProjectLink, ProjectMetric, ProjectGallery, DetailSection, CodeSnippet, ProjectRevision)
- `lib/db.ts` - Singleton PrismaClient export with development hot-reload protection
- `prisma.config.ts` - Prisma 7 configuration loading .env and .env.local
- `prisma/migrations/20260125032252_init/migration.sql` - Initial migration creating all 12 tables
- `prisma/migrations/migration_lock.toml` - Migration lock file for PostgreSQL

**Modified:**
- `package.json` - Added @prisma/client, prisma, dotenv dependencies
- `package-lock.json` - Locked Prisma dependencies
- `.gitignore` - Added .env and database-related ignores

## Decisions Made

**1. Prisma 7 Configuration Pattern**
- Rationale: Prisma 7 introduces prisma.config.ts for datasource configuration instead of hardcoding url in schema.prisma, enabling better environment management

**2. Singleton PrismaClient Pattern**
- Rationale: Prevents connection exhaustion during Next.js development hot-reload by reusing the same PrismaClient instance via globalThis

**3. Prisma Accelerate Connection String**
- Rationale: Used prisma+postgres:// format for connection pooling and query caching capabilities via Prisma Accelerate

**4. JSON Fields for Flexible Data**
- Rationale: Skills.items, Experience.bullets, Project.tech/tags stored as JSON for flexibility in nested structures without additional tables

**5. Featured Boolean for Projects**
- Rationale: Added Project.featured field (not in original schema) to enable homepage showcase filtering alongside existing status field

**6. Comprehensive Indexing**
- Rationale: Added indexes on order fields (Social, Skill, Experience), Project.slug, Project.status+featured for efficient queries

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added .env.local override in prisma.config.ts**
- **Found during:** Task 3 (Generate Client and Run Migration)
- **Issue:** Plan specified .env for DATABASE_URL, but Next.js convention uses .env.local for local overrides. Without override, .env.local values wouldn't be respected
- **Fix:** Added second config() call with override: true to load .env.local after .env
- **Files modified:** prisma.config.ts
- **Verification:** DATABASE_URL from .env.local successfully loaded, migration applied
- **Committed in:** 3464dfe (part of Task 3 commit)

**2. [Rule 2 - Missing Critical] Installed dotenv as dev dependency**
- **Found during:** Task 3 (Generate Client and Run Migration)
- **Issue:** prisma.config.ts requires dotenv for environment loading, but it wasn't in package.json
- **Fix:** Added "dotenv": "^17.2.3" to devDependencies
- **Files modified:** package.json, package-lock.json
- **Verification:** dotenv import succeeds, environment variables load correctly
- **Committed in:** 3464dfe (part of Task 3 commit)

**3. [Rule 1 - Bug] Fixed datasource provider specification**
- **Found during:** Task 2 (Define Complete Prisma Schema)
- **Issue:** Initial schema had datasource db block with provider but no url (Prisma 7 pattern), which caused warnings during validation
- **Fix:** Kept datasource block minimal with only provider = "postgresql", url handled in prisma.config.ts
- **Files modified:** prisma/schema.prisma
- **Verification:** Schema validates successfully with Prisma 7 CLI
- **Committed in:** 34b8271 (part of Task 2 commit)

---

**Total deviations:** 3 auto-fixed (2 missing critical, 1 bug)
**Impact on plan:** All auto-fixes necessary for Prisma 7 compatibility and Next.js conventions. No scope creep.

## Issues Encountered

None - all tasks executed smoothly with Prisma 7.3.0.

## User Setup Required

**Database connection requires manual configuration.**

**Environment variables to add:**
- Add `DATABASE_URL` to `.env.local` with PostgreSQL connection string
- Format: `prisma+postgres://localhost:51213/?api_key=...` (Prisma Accelerate format)
- Or standard: `postgresql://user:password@localhost:5432/portfolio_nextjs?schema=public`

**Verification:**
```bash
npx prisma studio
# Should open Prisma Studio showing all 12 tables
```

**Note:** Current setup uses Prisma Accelerate local connection. For production deployment, configure production DATABASE_URL.

## Next Phase Readiness

**Ready for:**
- **01-04 Auth Layer:** User model exists for admin authentication
- **01-05 Seed Data:** All content models ready (About, Social, Skill, Experience, Project)
- **Phase 02 Admin CMS:** Schema supports full CRUD operations on all content types
- **Phase 03 Portfolio Pages:** Content models have all fields needed for rendering

**Schema capabilities:**
- User authentication (hashed password, unique email)
- Profile info (About, Social links with ordering)
- Skills grouped by category with flexible JSON items
- Experience with nested bullets via JSON
- Projects with comprehensive relations (links, metrics, gallery, sections, code snippets, revisions)
- Featured projects for homepage filtering
- Version tracking and revisions for projects

**No blockers.** Database layer is complete and ready for data seeding.

---
*Phase: 01-foundation-security*
*Completed: 2026-01-25*
