import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { ProjectForm } from '@/components/admin/forms/project-form'

interface EditProjectPageProps {
  params: {
    id: string
  }
}

export const metadata = {
  title: 'Edit Project | Admin',
}

async function getProject(id: string) {
  const project = await prisma.project.findUnique({
    where: { id, deletedAt: null },
    include: {
      gallery: {
        where: { order: 0 },
        take: 1
      }
    }
  })

  if (!project) return null

  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    category: project.category || undefined,
    description: project.description || undefined,
    longDescription: project.longDescription || undefined,
    summary: project.summary || undefined,
    tech: (project.tech as string[]) || [],
    tags: (project.tags as string[]) || [],
    highlights: (project.highlights as string[]) || [],
    timeline: project.timeline || undefined,
    team: project.team || undefined,
    featured: project.featured,
    status: project.status,
    imageUrl: project.gallery[0]?.src || undefined,
  }
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const project = await getProject(params.id)

  if (!project) {
    notFound()
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Edit Project</h1>
        <p className="text-muted-foreground mt-1">
          Update project details
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <ProjectForm mode="edit" initialData={project} />
      </div>
    </div>
  )
}
