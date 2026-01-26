import { cache } from 'react'
import { prisma } from '@/lib/db'

/**
 * Get all social links ordered by order field
 * Cached to deduplicate requests across the render tree
 */
export const getSocialLinks = cache(async () => {
  return prisma.social.findMany({
    orderBy: { order: 'asc' }
  })
})

/**
 * Get about data (single record pattern)
 * Cached to deduplicate requests across the render tree
 */
export const getAboutData = cache(async () => {
  return prisma.about.findFirst()
})
