/**
 * Loading skeleton for project detail page
 * Displays while project data is being fetched
 */
export default function ProjectLoading() {
  return (
    <div className="min-h-screen py-12 animate-pulse">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header skeleton */}
        <header className="mb-8 space-y-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 h-5">
            <div className="w-20 h-4 bg-gray-800 rounded"></div>
            <span className="text-gray-600">/</span>
            <div className="w-32 h-4 bg-gray-800 rounded"></div>
          </div>

          {/* Title */}
          <div className="h-10 bg-gray-800 rounded w-3/4"></div>

          {/* Category */}
          <div className="h-6 bg-gray-800 rounded w-1/4"></div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            <div className="w-20 h-6 bg-gray-800 rounded-full"></div>
            <div className="w-24 h-6 bg-gray-800 rounded-full"></div>
            <div className="w-16 h-6 bg-gray-800 rounded-full"></div>
          </div>
        </header>

        {/* Description skeleton */}
        <section className="mb-8 space-y-3">
          <div className="h-5 bg-gray-800 rounded w-full"></div>
          <div className="h-5 bg-gray-800 rounded w-full"></div>
          <div className="h-5 bg-gray-800 rounded w-3/4"></div>
        </section>

        {/* Tech Stack skeleton */}
        <section className="mb-8 space-y-4">
          <div className="h-7 bg-gray-800 rounded w-32"></div>
          <div className="flex flex-wrap gap-2">
            <div className="w-24 h-10 bg-gray-800 rounded-lg"></div>
            <div className="w-32 h-10 bg-gray-800 rounded-lg"></div>
            <div className="w-28 h-10 bg-gray-800 rounded-lg"></div>
            <div className="w-20 h-10 bg-gray-800 rounded-lg"></div>
          </div>
        </section>

        {/* Metrics skeleton */}
        <section className="mb-8 space-y-4">
          <div className="h-7 bg-gray-800 rounded w-32"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 bg-gray-900 rounded-lg border border-gray-800">
                <div className="h-8 bg-gray-800 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-800 rounded w-full"></div>
              </div>
            ))}
          </div>
        </section>

        {/* Links skeleton */}
        <section className="mb-8">
          <div className="flex flex-wrap gap-4">
            <div className="w-32 h-12 bg-gray-800 rounded-lg"></div>
            <div className="w-40 h-12 bg-gray-800 rounded-lg"></div>
          </div>
        </section>

        {/* Gallery skeleton */}
        <section className="mb-12 space-y-6">
          <div className="h-7 bg-gray-800 rounded w-24"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-2">
                <div className="aspect-video bg-gray-900 rounded-lg border border-gray-800"></div>
                <div className="h-4 bg-gray-800 rounded w-3/4 mx-auto"></div>
              </div>
            ))}
          </div>
        </section>

        {/* Content sections skeleton */}
        <div className="space-y-12">
          {[1, 2].map((i) => (
            <section key={i} className="space-y-6">
              <div className="h-7 bg-gray-800 rounded w-48"></div>
              <div className="space-y-3">
                <div className="h-5 bg-gray-800 rounded w-full"></div>
                <div className="h-5 bg-gray-800 rounded w-full"></div>
                <div className="h-5 bg-gray-800 rounded w-5/6"></div>
              </div>
              {/* Code block skeleton */}
              <div className="rounded-lg overflow-hidden bg-[#0d1117] border border-gray-800">
                <div className="px-4 py-2 bg-[#161b22] border-b border-gray-800">
                  <div className="h-4 bg-gray-700 rounded w-32"></div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-full"></div>
                  <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-700 rounded w-4/5"></div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
