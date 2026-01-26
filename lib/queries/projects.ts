import { cache } from 'react'
import { prisma } from '@/lib/db'

/**
 * Get featured projects (published only, up to 5)
 * Used for homepage featured work section
 * Cached to deduplicate requests across the render tree
 */
export const getFeaturedProjects = cache(async () => {
  return prisma.project.findMany({
    where: {
      status: 'published',
      featured: true
    },
    orderBy: { updatedAt: 'desc' },
    take: 5
  })
})

/**
 * Get all published projects
 * Used for projects list page
 * Cached to deduplicate requests across the render tree
 */
export const getProjects = cache(async () => {
  return prisma.project.findMany({
    where: { status: 'published' },
    orderBy: { updatedAt: 'desc' }
  })
})

/**
 * Get single project by slug with all relations
 * Used for project detail page
 * Cached to deduplicate requests across the render tree
 */
export const getProjectBySlug = cache(async (slug: string) => {
  return prisma.project.findUnique({
    where: { slug },
    include: {
      links: { orderBy: { order: 'asc' } },
      gallery: { orderBy: { order: 'asc' } },
      sections: {
        orderBy: { order: 'asc' },
        include: {
          snippets: { orderBy: { order: 'asc' } }
        }
      },
      metrics: { orderBy: { order: 'asc' } }
    }
  })
})
