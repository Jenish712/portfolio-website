import { Skeleton } from '@/components/ui/Skeleton'

/**
 * Loading skeleton for projects page
 * Shows during navigation and data fetching
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Page title skeleton */}
      <Skeleton className="h-10 w-48 mb-4" />
      <Skeleton className="h-6 w-96 mb-8" />

      {/* Filter chips skeleton */}
      <div className="flex flex-wrap gap-2 mb-8">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-20 rounded-full" />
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
            <Skeleton className="h-7 w-3/4" />

            {/* Description skeleton */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>

            {/* Tags skeleton */}
            <div className="flex flex-wrap gap-2 pt-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <Skeleton key={j} className="h-6 w-16 rounded-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
