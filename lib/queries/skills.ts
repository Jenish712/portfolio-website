import { cache } from 'react'
import { prisma } from '@/lib/db'

/**
 * Get all skills ordered by order field
 * Cached to deduplicate requests across the render tree
 */
export const getSkills = cache(async () => {
  return prisma.skill.findMany({
    orderBy: { order: 'asc' }
  })
})
