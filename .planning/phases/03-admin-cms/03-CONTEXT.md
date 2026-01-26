# Phase 3: Admin CMS - Context

**Gathered:** 2026-01-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Complete content management system where admin can create, edit, and delete all portfolio content (projects, experience, skills, about section) without touching code. This covers CRUD interfaces for existing data models - not adding new content types or public-facing features.

</domain>

<decisions>
## Implementation Decisions

### Form Design Patterns
- Array fields (tech, highlights, bullets) use add/remove buttons with inline inputs
- After save, redirect to list view (clear completion signal)
- Form layout: Claude's discretion (choose based on field relationships)
- Validation display: Claude's discretion (based on form complexity)

### Content Editing Flow
- Dedicated page per item (/admin/projects/[id]/edit pattern)
- WYSIWYG editor (TipTap or Lexical) for About section rich text
- Auto-save drafts periodically (every 30-60 seconds to prevent lost work)
- Draft/publish status control: Claude's discretion (choose clearest pattern)

### Content Listing Interface
- List layout presentation: Claude's discretion per content type (projects vs skills vs experience)
- Quick actions available:
  - Edit button
  - Delete with confirmation
  - Toggle published status (quick publish/unpublish)
  - Duplicate/clone item
- Advanced filters: status, category, date
- Default sorting: Manual order field (admin sets custom order number)
- Bulk actions: Checkboxes with bulk delete AND bulk publish/unpublish
- Projects list shows: thumbnail image, status, featured flag, last updated date
- Infinite scroll with option to skip/jump
- Create button position: Claude's discretion
- Action feedback: Item animation + toast notification
- Deletion: Soft delete with auto-purge after 30 days
- Skills reordering: Drag-and-drop for intuitive manual ordering
- Experience list: Show company + role title only (compact, scannable)

### Image Upload & Management
- Upload method: Click to browse + drag-and-drop zone (flexible, modern)
- Storage: Local public folder (/public/uploads) - simple, no external service
- Image editing: Claude's discretion (decide based on workflow needs)
- Multiple images per project with manual ordering (full control over presentation)

### Claude's Discretion
- Form layout structure (single column vs sectioned vs two-column)
- Validation error display pattern (inline vs summary vs toast)
- Draft/publish control UI (toggle vs buttons vs dropdown)
- List layout format per content type
- Create button positioning
- Image editing/cropping capabilities

</decisions>

<specifics>
## Specific Ideas

- "ALSO THAT HELLP FROM mcp playwright SO THAT YOU SEE WANT YOU DO" - User wants Playwright MCP integration to visually verify admin UI changes during development

</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope

</deferred>

---

*Phase: 03-admin-cms*
*Context gathered: 2026-01-26*
