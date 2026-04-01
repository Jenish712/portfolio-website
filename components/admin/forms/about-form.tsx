'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { updateAbout } from '@/app/actions/about'
import { RichTextEditor } from '@/components/admin/editors/rich-text-editor'
import { ImageUpload } from '@/components/admin/forms/image-upload'
import { inputClass } from '@/lib/utils/styles'

// Schema for the text fields managed by react-hook-form.
// summary and avatarUrl are managed separately via useState (RichTextEditor / ImageUpload).
const aboutTextSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  location: z.string().optional().nullable(),
  email: z.string().email('Must be a valid email').or(z.literal('')).optional().nullable(),
})

type AboutTextFormData = z.infer<typeof aboutTextSchema>

type About = {
  id: string
  name: string
  title: string
  summary: string
  location: string | null
  email: string | null
  avatarUrl: string | null
}

interface AboutFormProps {
  about: About
}

export function AboutForm({ about }: AboutFormProps) {
  const [isPending, startTransition] = useTransition()
  const [summary, setSummary] = useState(about.summary)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(about.avatarUrl)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AboutTextFormData>({
    resolver: zodResolver(aboutTextSchema),
    defaultValues: {
      name: about.name,
      title: about.title,
      location: about.location || '',
      email: about.email || '',
    },
  })

  function onSubmit(data: AboutTextFormData) {
    startTransition(async () => {
      try {
        const result = await updateAbout(about.id, {
          name: data.name,
          title: data.title,
          summary,
          location: data.location || null,
          email: data.email || null,
          avatarUrl,
        })
        if (result?.error) {
          toast.error(result.error)
          return
        }
        toast.success('About section updated')
      } catch {
        toast.error('Something went wrong')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Profile Info */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Profile Information</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Name *
            </label>
            <input
              type="text"
              {...register('name')}
              className={inputClass}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Title *
            </label>
            <input
              type="text"
              {...register('title')}
              placeholder="e.g., Full Stack Developer"
              className={inputClass}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Location
            </label>
            <input
              type="text"
              {...register('location')}
              placeholder="e.g., San Francisco, CA"
              className={inputClass}
            />
            {errors.location && (
              <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Email
            </label>
            <input
              type="email"
              {...register('email')}
              placeholder="contact@example.com"
              className={inputClass}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <ImageUpload
            value={avatarUrl || undefined}
            onChange={(url) => setAvatarUrl(url)}
            label="Profile Photo"
          />
        </div>
      </div>

      {/* Bio / Summary */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Bio / Summary</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Write about yourself, your background, and what you do. You can use formatting like bold, italic, headings, and lists.
        </p>

        <RichTextEditor
          content={summary}
          onChange={(html) => setSummary(html)}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
