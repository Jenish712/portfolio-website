'use server'

import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { verifySession } from '@/lib/dal'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export async function uploadImage(formData: FormData) {
  await verifySession()

  const file = formData.get('file') as File | null

  if (!file) {
    return { error: 'No file provided' }
  }

  if (file.size > MAX_FILE_SIZE) {
    return { error: 'File too large (max 5MB)' }
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: 'Invalid file type. Allowed: JPG, PNG, WebP, GIF' }
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())

    // Generate unique filename
    const ext = file.name.split('.').pop() || 'jpg'
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`

    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadDir, { recursive: true })

    const filepath = path.join(uploadDir, filename)
    await writeFile(filepath, buffer)

    return { url: `/uploads/${filename}` }
  } catch (error) {
    console.error('Upload failed:', error)
    return { error: 'Failed to upload file' }
  }
}
