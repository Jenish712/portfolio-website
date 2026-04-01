import { z } from 'zod'

export const aboutSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  summary: z.string().min(10, 'Summary must be at least 10 characters'),
  location: z.string().optional().nullable(),
  email: z.string().email('Must be a valid email').optional().nullable(),
  avatarUrl: z.string().url('Must be a valid URL').optional().nullable(),
})

export type AboutFormData = z.infer<typeof aboutSchema>
