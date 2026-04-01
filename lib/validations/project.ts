import { z } from 'zod'

export const projectSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only'),
  category: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  longDescription: z.string().optional().nullable(),
  summary: z.string().optional().nullable(),
  tech: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  timeline: z.string().optional().nullable(),
  team: z.string().optional().nullable(),
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
})

export type ProjectFormData = z.infer<typeof projectSchema>

// For gallery images
export const projectGallerySchema = z.object({
  src: z.string().url('Must be a valid URL'),
  alt: z.string().min(1, 'Alt text is required'),
  caption: z.string().optional(),
})

// For project links
export const projectLinkSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  url: z.string().url('Must be a valid URL'),
})
