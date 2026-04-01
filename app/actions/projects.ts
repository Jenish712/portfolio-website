'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const projectSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  category: z.string().optional(),
  description: z.string().optional(),
  longDescription: z.string().optional(),
  summary: z.string().optional(),
  tech: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  timeline: z.string().optional(),
  team: z.string().optional(),
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
})

export async function createProject(formData: FormData) {
  await verifySession()

  const rawData = {
    title: formData.get('title'),
    slug: formData.get('slug'),
    category: formData.get('category') || undefined,
    description: formData.get('description') || undefined,
    longDescription: formData.get('longDescription') || undefined,
    summary: formData.get('summary') || undefined,
    tech: JSON.parse((formData.get('tech') as string) || '[]'),
    tags: JSON.parse((formData.get('tags') as string) || '[]'),
    highlights: JSON.parse((formData.get('highlights') as string) || '[]'),
    timeline: formData.get('timeline') || undefined,
    team: formData.get('team') || undefined,
    featured: formData.get('featured') === 'true',
    status: formData.get('status') as 'draft' | 'published' || 'draft',
  }

  const validated = projectSchema.parse(rawData)
  const imageUrl = formData.get('imageUrl') as string | null

  // Check for duplicate slug
  const existing = await prisma.project.findFirst({
    where: { slug: validated.slug, deletedAt: null }
  })
  if (existing) {
    return { error: 'A project with this slug already exists' }
  }

  const project = await prisma.project.create({
    data: validated
  })

  // Create gallery entry if image provided
  if (imageUrl) {
    await prisma.projectGallery.create({
      data: {
        projectId: project.id,
        src: imageUrl,
        alt: validated.title,
        order: 0
      }
    })
  }

  revalidatePath('/admin/projects')
  if (project.status === 'published') {
    revalidatePath('/')
    revalidatePath('/projects')
  }

  redirect('/admin/projects')
}

export async function updateProject(id: string, formData: FormData) {
  await verifySession()

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) throw new Error('Project not found')

  const rawData = {
    title: formData.get('title'),
    slug: formData.get('slug'),
    category: formData.get('category') || undefined,
    description: formData.get('description') || undefined,
    longDescription: formData.get('longDescription') || undefined,
    summary: formData.get('summary') || undefined,
    tech: JSON.parse((formData.get('tech') as string) || '[]'),
    tags: JSON.parse((formData.get('tags') as string) || '[]'),
    highlights: JSON.parse((formData.get('highlights') as string) || '[]'),
    timeline: formData.get('timeline') || undefined,
    team: formData.get('team') || undefined,
    featured: formData.get('featured') === 'true',
    status: formData.get('status') as 'draft' | 'published' || 'draft',
  }

  const validated = projectSchema.parse(rawData)
  const imageUrl = formData.get('imageUrl') as string | null

  // Check for duplicate slug (excluding current project)
  const existing = await prisma.project.findFirst({
    where: {
      slug: validated.slug,
      deletedAt: null,
      id: { not: id }
    }
  })
  if (existing) {
    return { error: 'A project with this slug already exists' }
  }

  const updated = await prisma.project.update({
    where: { id },
    data: validated
  })

  // Update gallery entry if image provided
  if (imageUrl) {
    // Find existing gallery entry with order 0 (featured image)
    const existingGallery = await prisma.projectGallery.findFirst({
      where: { projectId: id, order: 0 }
    })

    if (existingGallery) {
      // Update existing featured image
      await prisma.projectGallery.update({
        where: { id: existingGallery.id },
        data: { src: imageUrl, alt: validated.title }
      })
    } else {
      // Create new featured image
      await prisma.projectGallery.create({
        data: {
          projectId: id,
          src: imageUrl,
          alt: validated.title,
          order: 0
        }
      })
    }
  }

  revalidatePath('/admin/projects')
  revalidatePath('/')
  revalidatePath('/projects')
  if (project.slug !== updated.slug) {
    revalidatePath(`/projects/${project.slug}`)
  }
  revalidatePath(`/projects/${updated.slug}`)

  redirect('/admin/projects')
}

export async function deleteProject(id: string) {
  await verifySession()

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) throw new Error('Project not found')

  await prisma.project.update({
    where: { id },
    data: { deletedAt: new Date() }
  })

  revalidatePath('/admin/projects')
  if (project.status === 'published') {
    revalidatePath('/')
    revalidatePath('/projects')
    revalidatePath(`/projects/${project.slug}`)
  }

  return { success: true }
}

export async function toggleProjectStatus(id: string) {
  await verifySession()

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) throw new Error('Project not found')

  const newStatus = project.status === 'published' ? 'draft' : 'published'

  await prisma.project.update({
    where: { id },
    data: { status: newStatus }
  })

  revalidatePath('/admin/projects')
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/projects/${project.slug}`)

  return { success: true, status: newStatus }
}

export async function bulkDeleteProjects(ids: string[]) {
  await verifySession()

  await prisma.project.updateMany({
    where: { id: { in: ids } },
    data: { deletedAt: new Date() }
  })

  revalidatePath('/admin/projects')
  revalidatePath('/')
  revalidatePath('/projects')

  return { success: true, count: ids.length }
}

export async function bulkUpdateProjectStatus(ids: string[], status: 'draft' | 'published') {
  await verifySession()

  await prisma.project.updateMany({
    where: { id: { in: ids } },
    data: { status }
  })

  revalidatePath('/admin/projects')
  revalidatePath('/')
  revalidatePath('/projects')

  return { success: true, count: ids.length }
}

export async function duplicateProject(id: string) {
  await verifySession()

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      links: true,
      metrics: true,
      gallery: true,
    }
  })
  if (!project) throw new Error('Project not found')

  const { id: _, slug, createdAt, updatedAt, deletedAt, links, metrics, gallery, ...projectData } = project

  const newProject = await prisma.project.create({
    data: {
      title: `${project.title} (Copy)`,
      slug: `${slug}-copy-${Date.now()}`,
      category: projectData.category,
      description: projectData.description,
      longDescription: projectData.longDescription,
      summary: projectData.summary,
      content: projectData.content as any,
      tech: projectData.tech as any,
      tags: projectData.tags as any,
      highlights: projectData.highlights as any,
      timeline: projectData.timeline,
      team: projectData.team,
      featured: projectData.featured,
      status: 'draft',
      version: projectData.version,
      links: {
        create: links.map(({ id, projectId, ...link }) => link)
      },
      metrics: {
        create: metrics.map(({ id, projectId, ...metric }) => metric)
      },
      gallery: {
        create: gallery.map(({ id, projectId, ...image }) => image)
      }
    }
  })

  revalidatePath('/admin/projects')

  return { success: true, project: newProject }
}
