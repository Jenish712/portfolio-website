import { Metadata } from 'next'
import { getProjects } from '@/lib/queries/projects'
import { ProjectFilters } from '@/components/project-filters'
import { ScrollReveal } from '@/components/animations/ScrollReveal'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Browse my portfolio of software projects and technical work',
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  // Extract unique tags from all projects for filter chips
  const allTags = projects.flatMap(p => p.tags as string[])
  const categories = Array.from(new Set(allTags)).filter(Boolean).sort()

  return (
    <div className="container mx-auto px-4 py-16">
      <ScrollReveal>
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-mono text-foreground mb-4">
            Projects
          </h1>
          <p className="text-muted-foreground">
            A collection of my technical projects and work
          </p>
        </div>
      </ScrollReveal>

      <ProjectFilters projects={projects} categories={categories} />
    </div>
  )
}
