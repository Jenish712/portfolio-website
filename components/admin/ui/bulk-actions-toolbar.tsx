'use client'

interface BulkActionsToolbarProps {
  selectedCount: number
  onDelete: () => void
  onPublish: () => void
  onUnpublish: () => void
  onClearSelection: () => void
}

export function BulkActionsToolbar({
  selectedCount,
  onDelete,
  onPublish,
  onUnpublish,
  onClearSelection,
}: BulkActionsToolbarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-card border border-border rounded-lg shadow-lg px-4 py-3 flex items-center gap-4">
      <span className="text-sm text-muted-foreground">
        {selectedCount} selected
      </span>
      <div className="h-4 w-px bg-border" />
      <button
        onClick={onPublish}
        className="text-sm font-medium text-foreground hover:text-primary transition-colors"
      >
        Publish
      </button>
      <button
        onClick={onUnpublish}
        className="text-sm font-medium text-foreground hover:text-primary transition-colors"
      >
        Unpublish
      </button>
      <button
        onClick={onDelete}
        className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
      >
        Delete
      </button>
      <div className="h-4 w-px bg-border" />
      <button
        onClick={onClearSelection}
        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Clear
      </button>
    </div>
  )
}
