'use server'

import { revalidatePath } from 'next/cache'
import sanitizeHtml from 'sanitize-html'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/db'
import { aboutSchema, type AboutFormData } from '@/lib/validations/about'

// Sanitization config - whitelist only safe tags
const sanitizeConfig: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'em', 'b', 'i', 'u',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li',
    'a', 'blockquote', 'code', 'pre'
  ],
  allowedAttributes: {
    'a': ['href', 'target', 'rel'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  // Ensure links open in new tab safely
  transformTags: {
    'a': (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    }),
  },
}

export async function updateAbout(id: string, data: AboutFormData & { summary: string }) {
  await verifySession()

  // Validate basic fields
  const validated = aboutSchema.parse({
    name: data.name,
    title: data.title,
    summary: data.summary,
    location: data.location,
    email: data.email,
    avatarUrl: data.avatarUrl,
  })

  // Sanitize HTML content to prevent XSS
  const sanitizedSummary = sanitizeHtml(validated.summary, sanitizeConfig)

  const existing = await prisma.about.findUnique({ where: { id } })
  if (!existing) {
    return { error: 'About section not found' }
  }

  await prisma.about.update({
    where: { id },
    data: {
      ...validated,
      summary: sanitizedSummary,
    },
  })

  revalidatePath('/admin/about')
  revalidatePath('/about')
  revalidatePath('/')

  return { success: true }
}

export async function createAboutIfNotExists() {
  await verifySession()

  const existing = await prisma.about.findFirst()
  if (existing) {
    return { about: existing }
  }

  const about = await prisma.about.create({
    data: {
      name: 'Your Name',
      title: 'Your Title',
      summary: '<p>Write something about yourself...</p>',
    }
  })

  revalidatePath('/admin/about')

  return { about }
}
