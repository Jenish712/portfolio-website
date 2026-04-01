import { cache } from 'react'
import { prisma } from '@/lib/db'

/**
 * Get all experience entries ordered by order field
 * Cached to deduplicate requests across the render tree
 */
export const getExperience = cache(async () => {
  return prisma.experience.findMany({
    orderBy: { order: 'asc' }
  })
})
