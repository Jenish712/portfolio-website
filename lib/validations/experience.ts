import { z } from 'zod'

export const experienceSchema = z.object({
  role: z.string().min(2, 'Role must be at least 2 characters'),
  org: z.string().min(2, 'Organization must be at least 2 characters'),
  location: z.string().optional().nullable(),
  period: z.string().min(3, 'Period is required (e.g., "Jan 2024 - Present")'),
  bullets: z.array(z.string()).default([]),
  order: z.number().int().default(0),
})

export type ExperienceFormData = z.infer<typeof experienceSchema>
