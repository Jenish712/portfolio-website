'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/db'
import { experienceSchema, type ExperienceFormData } from '@/lib/validations/experience'

export async function createExperience(data: ExperienceFormData) {
  await verifySession()

  const validated = experienceSchema.parse(data)

  // Get max order value
  const maxOrder = await prisma.experience.aggregate({
    _max: { order: true },
    where: { deletedAt: null }
  })

  await prisma.experience.create({
    data: {
      ...validated,
      order: (maxOrder._max.order ?? -1) + 1,
    }
  })

  revalidatePath('/admin/experience')
  revalidatePath('/about')
  redirect('/admin/experience')
}

export async function updateExperience(id: string, data: ExperienceFormData) {
  await verifySession()

  const validated = experienceSchema.parse(data)

  const existing = await prisma.experience.findUnique({ where: { id } })
  if (!existing) {
    return { error: 'Experience not found' }
  }

  await prisma.experience.update({
    where: { id },
    data: validated,
  })

  revalidatePath('/admin/experience')
  revalidatePath('/about')
  redirect('/admin/experience')
}

export async function deleteExperience(id: string) {
  await verifySession()

  await prisma.experience.update({
    where: { id },
    data: { deletedAt: new Date() }
  })

  revalidatePath('/admin/experience')
  revalidatePath('/about')

  return { success: true }
}

export async function reorderExperiences(orderedIds: string[]) {
  await verifySession()

  // Update each experience with its new order
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.experience.update({
        where: { id },
        data: { order: index }
      })
    )
  )

  revalidatePath('/admin/experience')
  revalidatePath('/about')

  return { success: true }
}
