'use client'

import { Project } from '@prisma/client'

interface ProjectFiltersProps {
  projects: Project[]
  categories: string[]
}

export function ProjectFilters({ projects, categories }: ProjectFiltersProps) {
  // Placeholder component - will be implemented in plan 02-03
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Project filtering coming soon (Plan 02-03)
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <div key={project.id} className="p-6 border rounded-lg">
            <h3 className="font-mono font-bold mb-2">{project.title}</h3>
            <p className="text-sm text-muted-foreground">{project.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
