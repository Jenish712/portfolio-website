---
phase: 03-admin-cms
plan: 02
subsystem: admin-cms
tags: [prisma, soft-delete, server-actions, react-optimistic-ui, bulk-operations]

# Dependency graph
requires:
  - phase: 03-01
    provides: Admin CMS foundation infrastructure
provides:
  - Projects list page with CRUD operations
  - Soft delete implementation for projects
  - Bulk operations (delete, publish, unpublish)
  - Optimistic UI updates with toast notifications
  - Project duplication functionality
affects: [03-03-project-edit-form, 03-04-experience-skill-management]

# Tech tracking
tech-stack:
  added: []
  patterns: [soft delete with deletedAt timestamp, optimistic updates with useOptimistic, bulk operations with multi-select, server actions with revalidation]

key-files:
  created:
    - app/actions/projects.ts
    - app/(admin)/admin/projects/page.tsx
    - components/admin/lists/project-list.tsx
    - components/admin/ui/bulk-actions-toolbar.tsx
    - prisma/migrations/20260128031627_add_soft_delete/migration.sql
  modified:
    - prisma/schema.prisma
    - lib/dal.ts
    - components/admin/ui/delete-dialog.tsx
    - app/(admin)/layout.tsx

key-decisions:
  - "Used soft delete (deletedAt timestamp) instead of hard delete for data recovery"
  - "Implemented optimistic UI updates for instant feedback on mutations"
  - "Added project duplication feature for quick template creation"
  - "Used bulk operations with confirmation dialog for mass actions"
  - "Filtered soft-deleted projects at DAL level for consistent data access"

patterns-established:
  - "Soft delete pattern: deletedAt field with null check in all queries"
  - "Optimistic updates: useOptimistic hook for immediate UI feedback"
  - "Bulk actions: toolbar appears when items selected, confirmation for destructive actions"
  - "Server actions: verifySession + mutation + revalidatePath pattern"

# Metrics
duration: 8min
completed: 2026-01-27
---

# Phase 3 Plan 02: Projects List with CRUD Operations Summary

**Projects admin interface with soft delete, bulk operations, and optimistic UI updates**

## Performance

- **Duration:** 8 min
- **Started:** 2026-01-27T20:35:26Z
- **Completed:** 2026-01-27T20:43:22Z
- **Tasks:** 3
- **Files modified:** 9 (5 created, 4 updated)

## Accomplishments
- Projects list page at /admin/projects with full CRUD interface
- Soft delete implementation (deletedAt field) across Project model
- Individual actions: edit, toggle publish status, duplicate, delete
- Bulk operations: select all, bulk publish, bulk unpublish, bulk delete
- Optimistic UI updates for instant feedback on all mutations
- Status filtering (all/published/draft) with project counts
- Delete confirmation dialogs for both single and bulk operations
- Toast notifications for all mutation outcomes
- Admin navigation updated with Projects link

## Task Commits

Each task was committed atomically:

| Task | Commit | Description |
|------|--------|-------------|
| 1 | 0527fd9 | Add soft delete support to Project model |
| 2 | 139b3d1 | Create project server actions and UI components |
| 3 | 98df64a | Create projects list page and update navigation |

## Technical Implementation

### Soft Delete Architecture

**Database Schema:**
- Added `deletedAt DateTime?` field to Project model
- All DAL queries filter `deletedAt: null` automatically
- Public queries exclude soft-deleted records
- Admin stats exclude soft-deleted counts

**Recovery Window:**
- Soft-deleted projects retained in database
- Can be restored within 30 days (future feature)
- Hard delete via cleanup job (future implementation)

### Server Actions

**Individual Operations:**
- `deleteProject(id)` - Soft delete with revalidation
- `toggleProjectStatus(id)` - Publish/unpublish toggle
- `duplicateProject(id)` - Creates draft copy with timestamped slug

**Bulk Operations:**
- `bulkDeleteProjects(ids)` - Soft delete multiple projects
- `bulkUpdateProjectStatus(ids, status)` - Bulk publish/unpublish

**Revalidation Strategy:**
- All mutations revalidate `/admin/projects`
- Published project changes revalidate `/`, `/projects`, `/projects/[slug]`
- Ensures ISR cache stays fresh across site

### Optimistic UI Pattern

```typescript
const [projects, setOptimisticProjects] = useOptimistic(initialProjects)

// Immediate UI update before server action
setOptimisticProjects(projects.filter(p => p.id !== id))

// Server action completes, revalidation triggers
await deleteProject(id)
toast.success('Project deleted')
```

**Benefits:**
- Zero perceived latency for user interactions
- Fallback to server state on error
- Combines with toast notifications for confirmation

### Bulk Actions UX

**Multi-select:**
- Checkbox column for individual selection
- "Select all" in table header
- Selection count badge

**Floating Toolbar:**
- Appears at bottom-center when items selected
- Actions: Publish, Unpublish, Delete, Clear
- Fixed position for accessibility

**Confirmation:**
- Delete requires confirmation dialog
- Shows count of affected items
- Async state during operation

### Project List Features

**Table Columns:**
- Checkbox (selection)
- Project (thumbnail + title + category)
- Status (badge: published/draft)
- Featured (badge if featured)
- Updated (last modified date)
- Actions (edit, toggle status, duplicate, delete)

**Filtering:**
- Status filter: all/published/draft
- Project count display
- Instant client-side filtering

**Actions:**
- Edit: Links to `/admin/projects/[id]/edit` (future)
- Toggle Status: Eye/EyeOff icon, optimistic update
- Duplicate: Copy icon, creates draft with "-copy-{timestamp}" slug
- Delete: Trash icon, confirmation dialog

## Integration Points

**DAL Functions Used:**
- `getProjectsForAdmin()` - Fetches all non-deleted projects
- `verifySession()` - Auth check in all server actions

**Component Dependencies:**
- `DeleteDialog` - Updated with async support and loading state
- `BulkActionsToolbar` - New reusable component
- `ProjectList` - Main list component with state management

**Navigation:**
- Admin layout updated with Projects link
- Links to future edit page: `/admin/projects/[id]/edit`

## Deviations from Plan

None - plan executed exactly as written.

## Next Phase Readiness

**Blockers:** None

**For 03-03 (Project Edit Form):**
- Edit link ready: `/admin/projects/[id]/edit`
- `getProjectByIdForAdmin(id)` DAL function available
- Server actions ready for update operations
- Validation schemas from 03-01 ready for form integration

**For 03-04 (Experience/Skill Management):**
- List pattern established and reusable
- Bulk actions pattern can be replicated
- Soft delete pattern can extend to other models

## Lessons Learned

**What Worked Well:**
- Optimistic UI provides excellent UX for mutations
- Soft delete safer than hard delete for production
- Bulk actions significantly improve admin efficiency
- Server actions with revalidation pattern is clean and maintainable

**What Could Be Improved:**
- JSON type assertions needed for duplicate action (Prisma 5 JsonValue type)
- Could add keyboard shortcuts for power users (future enhancement)
- Could add drag-and-drop reordering (future enhancement)

## Files Modified

**Created:**
- `app/actions/projects.ts` - 5 server actions with auth and revalidation
- `app/(admin)/admin/projects/page.tsx` - Projects list page with header
- `components/admin/lists/project-list.tsx` - Main list component (300+ lines)
- `components/admin/ui/bulk-actions-toolbar.tsx` - Floating toolbar for bulk actions
- `prisma/migrations/20260128031627_add_soft_delete/migration.sql` - Adds deletedAt field

**Modified:**
- `prisma/schema.prisma` - Added deletedAt to Project model
- `lib/dal.ts` - Added deletedAt filters and getProjectByIdForAdmin()
- `components/admin/ui/delete-dialog.tsx` - Added async support with loading state
- `app/(admin)/layout.tsx` - Added Projects navigation link

## Success Criteria Met

- ✅ Projects list page at /admin/projects shows all projects
- ✅ Status filter works (all/published/draft)
- ✅ Individual actions: edit link, toggle status, duplicate, delete
- ✅ Bulk actions: select all, bulk publish, bulk unpublish, bulk delete
- ✅ Delete uses soft delete (deletedAt timestamp)
- ✅ All actions show toast notifications
- ✅ Optimistic UI updates provide instant feedback
- ✅ Admin navigation includes Projects link

---

**Plan Status:** ✅ COMPLETE
**Ready for:** Phase 3 Plan 03 (Project Edit Form)
