import Link from 'next/link'
import { Project } from '@prisma/client'
import { cn } from '@/lib/utils'

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const tags = project.tags as string[]

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "group block p-6 rounded-lg border border-border bg-card hover:border-primary card-hover"
      )}
    >
      <h3 className="font-mono text-xl font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
        {project.title}
      </h3>
      
      {project.description && (
        <p className="text-muted-foreground mb-4 line-clamp-2">
          {project.description}
        </p>
      )}
      
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground font-mono"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
