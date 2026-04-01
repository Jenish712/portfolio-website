'use server'

import { revalidatePath } from 'next/cache'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/db'
import { skillSchema, type SkillFormData } from '@/lib/validations/skill'

export async function createSkill(data: SkillFormData) {
  await verifySession()

  const validated = skillSchema.parse(data)

  // Get max order value
  const maxOrder = await prisma.skill.aggregate({
    _max: { order: true },
    where: { deletedAt: null }
  })

  const skill = await prisma.skill.create({
    data: {
      ...validated,
      order: (maxOrder._max.order ?? -1) + 1,
    }
  })

  revalidatePath('/admin/skills')
  revalidatePath('/about')

  return { success: true, skill }
}

export async function updateSkill(id: string, data: SkillFormData) {
  await verifySession()

  const validated = skillSchema.parse(data)

  const existing = await prisma.skill.findUnique({ where: { id } })
  if (!existing) {
    return { error: 'Skill group not found' }
  }

  await prisma.skill.update({
    where: { id },
    data: validated,
  })

  revalidatePath('/admin/skills')
  revalidatePath('/about')

  return { success: true }
}

export async function deleteSkill(id: string) {
  await verifySession()

  await prisma.skill.update({
    where: { id },
    data: { deletedAt: new Date() }
  })

  revalidatePath('/admin/skills')
  revalidatePath('/about')

  return { success: true }
}

export async function reorderSkills(orderedIds: string[]) {
  await verifySession()

  // Update each skill with its new order
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.skill.update({
        where: { id },
        data: { order: index }
      })
    )
  )

  revalidatePath('/admin/skills')
  revalidatePath('/about')

  return { success: true }
}
