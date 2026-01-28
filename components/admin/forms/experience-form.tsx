'use client'

import { useState, useTransition } from 'react'
import toast from 'react-hot-toast'
import { createExperience, updateExperience } from '@/app/actions/experience'
import { ArrayField } from './array-field'

type Experience = {
  id: string
  role: string
  org: string
  location: string | null
  period: string
  bullets: string[]
  order: number
}

interface ExperienceFormProps {
  experience?: Experience | null
}

export function ExperienceForm({ experience }: ExperienceFormProps) {
  const [isPending, startTransition] = useTransition()
  const [formData, setFormData] = useState({
    role: experience?.role || '',
    org: experience?.org || '',
    location: experience?.location || '',
    period: experience?.period || '',
    bullets: experience?.bullets || [],
    order: experience?.order || 0,
  })

  function handleChange(field: keyof typeof formData, value: string | string[] | number) {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    startTransition(async () => {
      try {
        if (experience) {
          const result = await updateExperience(experience.id, formData)
          if (result?.error) {
            toast.error(result.error)
            return
          }
        } else {
          await createExperience(formData)
        }
        toast.success(experience ? 'Experience updated' : 'Experience created')
      } catch (error) {
        toast.error('Something went wrong')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Experience Details</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Role / Title *
            </label>
            <input
              value={formData.role}
              onChange={(e) => handleChange('role', e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Organization *
            </label>
            <input
              value={formData.org}
              onChange={(e) => handleChange('org', e.target.value)}
              placeholder="e.g., Tech Company Inc."
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Location
            </label>
            <input
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., San Francisco, CA"
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Period *
            </label>
            <input
              value={formData.period}
              onChange={(e) => handleChange('period', e.target.value)}
              placeholder="e.g., Jan 2023 - Present"
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        <div className="mt-6">
          <ArrayField
            label="Responsibilities & Achievements"
            values={formData.bullets}
            onChange={(v) => handleChange('bullets', v)}
            placeholder="Describe a responsibility or achievement"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4">
        <a
          href="/admin/experience"
          className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancel
        </a>
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Saving...' : experience ? 'Update Experience' : 'Create Experience'}
        </button>
      </div>
    </form>
  )
}
