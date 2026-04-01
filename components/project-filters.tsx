'use client'

import { useState } from 'react'
import { Project } from '@prisma/client'
import { ProjectCard } from './project-card'
import { cn } from '@/lib/utils'

interface ProjectFiltersProps {
  projects: Project[]
  categories: string[]
}

/**
 * Client-side project filtering with category chips
 * Displays projects in a grid with filter controls
 */
export function ProjectFilters({ projects, categories }: ProjectFiltersProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filteredProjects = activeCategory
    ? projects.filter((p) => {
        const tags = p.tags as string[]
        return tags.includes(activeCategory)
      })
    : projects

  return (
    <div className="space-y-8">
      {/* Filter chips */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Project category filters">
          <button
            onClick={() => setActiveCategory(null)}
            aria-pressed={activeCategory === null}
            className={cn(
              'px-4 py-2 rounded-full font-mono text-sm chip-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
              activeCategory === null
                ? 'bg-primary text-primary-foreground font-semibold'
                : 'border border-border text-muted-foreground hover:border-primary hover:text-primary'
            )}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={cn(
                'px-4 py-2 rounded-full font-mono text-sm chip-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                activeCategory === category
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'border border-border text-muted-foreground hover:border-primary hover:text-primary'
              )}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* Projects grid */}
      {filteredProjects.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">
          No projects found for this category.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
