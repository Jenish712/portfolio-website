'use server'

import { revalidatePath } from 'next/cache'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/db'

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
