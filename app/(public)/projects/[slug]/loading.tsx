import { Skeleton } from '@/components/ui/Skeleton'

/**
 * Loading skeleton for project detail page
 * Displays while project data is being fetched
 */
export default function ProjectLoading() {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header skeleton */}
        <header className="mb-8 space-y-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 h-5">
            <Skeleton className="w-20 h-4" />
            <span className="text-muted-foreground">/</span>
            <Skeleton className="w-32 h-4" />
          </div>

          {/* Title */}
          <Skeleton className="h-10 w-3/4" />

          {/* Category */}
          <Skeleton className="h-6 w-1/4" />

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            <Skeleton className="w-20 h-6 rounded-full" />
            <Skeleton className="w-24 h-6 rounded-full" />
            <Skeleton className="w-16 h-6 rounded-full" />
          </div>
        </header>

        {/* Description skeleton */}
        <section className="mb-8 space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </section>

        {/* Tech Stack skeleton */}
        <section className="mb-8 space-y-4">
          <Skeleton className="h-7 w-32" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="w-24 h-10 rounded-lg" />
            <Skeleton className="w-32 h-10 rounded-lg" />
            <Skeleton className="w-28 h-10 rounded-lg" />
            <Skeleton className="w-20 h-10 rounded-lg" />
          </div>
        </section>

        {/* Metrics skeleton */}
        <section className="mb-8 space-y-4">
          <Skeleton className="h-7 w-32" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 bg-muted/50 rounded-lg border border-border">
                <Skeleton className="h-8 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        </section>

        {/* Links skeleton */}
        <section className="mb-8">
          <div className="flex flex-wrap gap-4">
            <Skeleton className="w-32 h-12 rounded-lg" />
            <Skeleton className="w-40 h-12 rounded-lg" />
          </div>
        </section>

        {/* Gallery skeleton */}
        <section className="mb-12 space-y-6">
          <Skeleton className="h-7 w-24" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-video rounded-lg" />
                <Skeleton className="h-4 w-3/4 mx-auto" />
              </div>
            ))}
          </div>
        </section>

        {/* Content sections skeleton */}
        <div className="space-y-12">
          {[1, 2].map((i) => (
            <section key={i} className="space-y-6">
              <Skeleton className="h-7 w-48" />
              <div className="space-y-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-5/6" />
              </div>
              {/* Code block skeleton */}
              <div className="rounded-lg overflow-hidden border border-border">
                <div className="px-4 py-2 bg-muted/50 border-b border-border">
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="p-4 space-y-2 bg-muted/20">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
