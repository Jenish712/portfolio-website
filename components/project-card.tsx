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
        "group relative block overflow-hidden p-6 rounded-lg",
        "border border-border bg-secondary",
        "hover:border-primary hover:shadow-glow-primary transition-all duration-300"
      )}
    >
      {/* Left accent bar */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-l-lg" />

      <h3 className="font-mono text-xl font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
        {project.title}
      </h3>

      {project.description && (
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
          {project.description}
        </p>
      )}

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-xs bg-background border border-border text-accent px-2 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
