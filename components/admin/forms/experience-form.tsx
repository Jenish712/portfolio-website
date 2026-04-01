'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { createExperience, updateExperience } from '@/app/actions/experience'
import { ArrayField } from './array-field'
import { z } from 'zod'
import { experienceSchema, type ExperienceFormData } from '@/lib/validations/experience'
import { inputClass } from '@/lib/utils/styles'

// Use the zod input type so react-hook-form resolver types align correctly
// (bullets and order have .default() so they're optional in the input type)
type ExperienceFormInput = z.input<typeof experienceSchema>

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
  const [bullets, setBullets] = useState<string[]>(experience?.bullets || [])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExperienceFormInput>({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      role: experience?.role || '',
      org: experience?.org || '',
      location: experience?.location || '',
      period: experience?.period || '',
      bullets: experience?.bullets || [],
      order: experience?.order || 0,
    },
  })

  function onSubmit(data: ExperienceFormInput) {
    startTransition(async () => {
      try {
        const payload: ExperienceFormData = {
          role: data.role,
          org: data.org,
          location: data.location ?? null,
          period: data.period,
          bullets,
          order: data.order ?? 0,
        }
        if (experience) {
          const result = await updateExperience(experience.id, payload)
          if (result?.error) {
            toast.error(result.error)
            return
          }
        } else {
          await createExperience(payload)
        }
        toast.success(experience ? 'Experience updated' : 'Experience created')
      } catch {
        toast.error('Something went wrong')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Experience Details</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Role / Title *
            </label>
            <input
              {...register('role')}
              placeholder="e.g., Senior Software Engineer"
              className={inputClass}
            />
            {errors.role && (
              <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Organization *
            </label>
            <input
              {...register('org')}
              placeholder="e.g., Tech Company Inc."
              className={inputClass}
            />
            {errors.org && (
              <p className="mt-1 text-sm text-red-600">{errors.org.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Location
            </label>
            <input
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
              Period *
            </label>
            <input
              {...register('period')}
              placeholder="e.g., Jan 2023 - Present"
              className={inputClass}
            />
            {errors.period && (
              <p className="mt-1 text-sm text-red-600">{errors.period.message}</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <ArrayField
            label="Responsibilities & Achievements"
            values={bullets}
            onChange={setBullets}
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
