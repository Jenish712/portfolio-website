/**
 * Loading skeleton for projects page
 * Shows during navigation and data fetching
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Page title skeleton */}
      <div className="h-10 w-48 bg-muted animate-pulse rounded mb-4" />
      <div className="h-6 w-96 bg-muted animate-pulse rounded mb-8" />

      {/* Filter chips skeleton */}
      <div className="flex flex-wrap gap-2 mb-8">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-20 bg-muted animate-pulse rounded-full"
          />
        ))}
      </div>

      {/* Project cards skeleton */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="p-6 rounded-lg border border-border bg-card space-y-3"
          >
            {/* Title skeleton */}
            <div className="h-7 w-3/4 bg-muted animate-pulse rounded" />

            {/* Description skeleton */}
            <div className="space-y-2">
              <div className="h-4 w-full bg-muted animate-pulse rounded" />
              <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
            </div>

            {/* Tags skeleton */}
            <div className="flex flex-wrap gap-2 pt-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <div
                  key={j}
                  className="h-6 w-16 bg-muted animate-pulse rounded-full"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
