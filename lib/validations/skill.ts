import { z } from 'zod'

export const skillSchema = z.object({
  group: z.string().min(2, 'Group name must be at least 2 characters'),
  items: z.array(z.string()).min(1, 'At least one skill item required'),
  order: z.number().int().default(0),
})

export type SkillFormData = z.infer<typeof skillSchema>
