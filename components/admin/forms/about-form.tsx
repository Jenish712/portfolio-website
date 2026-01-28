'use client'

import { useState, useTransition } from 'react'
import toast from 'react-hot-toast'
import { updateAbout } from '@/app/actions/about'
import { RichTextEditor } from '@/components/admin/editors/rich-text-editor'
import { ImageUpload } from '@/components/admin/forms/image-upload'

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
  const [formData, setFormData] = useState({
    name: about.name,
    title: about.title,
    summary: about.summary,
    location: about.location || '',
    email: about.email || '',
    avatarUrl: about.avatarUrl || '',
  })

  function handleChange(field: keyof typeof formData, value: string | null) {
    setFormData(prev => ({ ...prev, [field]: value || '' }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    startTransition(async () => {
      try {
        const result = await updateAbout(about.id, formData)
        if (result?.error) {
          toast.error(result.error)
          return
        }
        toast.success('About section updated')
      } catch (error) {
        toast.error('Something went wrong')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g., Full Stack Developer"
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., San Francisco, CA"
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="contact@example.com"
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        <div className="mt-6">
          <ImageUpload
            value={formData.avatarUrl || undefined}
            onChange={(url) => handleChange('avatarUrl', url)}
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
          content={formData.summary}
          onChange={(html) => handleChange('summary', html)}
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
