'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'
import { ArrayField } from './array-field'
import { ImageUpload } from './image-upload'
import { createProject, updateProject } from '@/app/actions/projects'

const projectFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  category: z.string().optional(),
  description: z.string().optional(),
  longDescription: z.string().optional(),
  summary: z.string().optional(),
  tech: z.array(z.string()),
  tags: z.array(z.string()),
  highlights: z.array(z.string()),
  timeline: z.string().optional(),
  team: z.string().optional(),
  featured: z.boolean(),
  status: z.enum(['draft', 'published']),
})

type ProjectFormData = z.infer<typeof projectFormSchema>

interface ProjectFormProps {
  initialData?: Partial<ProjectFormData> & { id?: string; imageUrl?: string }
  mode: 'create' | 'edit'
}

export function ProjectForm({ initialData, mode }: ProjectFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [tech, setTech] = useState<string[]>(initialData?.tech || [])
  const [tags, setTags] = useState<string[]>(initialData?.tags || [])
  const [highlights, setHighlights] = useState<string[]>(initialData?.highlights || [])
  const [imageUrl, setImageUrl] = useState<string | undefined>(initialData?.imageUrl)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: initialData?.title || '',
      slug: initialData?.slug || '',
      category: initialData?.category || '',
      description: initialData?.description || '',
      longDescription: initialData?.longDescription || '',
      summary: initialData?.summary || '',
      tech: initialData?.tech || [],
      tags: initialData?.tags || [],
      highlights: initialData?.highlights || [],
      timeline: initialData?.timeline || '',
      team: initialData?.team || '',
      featured: initialData?.featured || false,
      status: initialData?.status || 'draft',
    }
  })

  const title = watch('title')

  // Auto-generate slug from title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value
    setValue('title', newTitle)

    if (mode === 'create' || !initialData?.slug) {
      const slug = newTitle
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
      setValue('slug', slug)
    }
  }

  const onSubmit = async (data: ProjectFormData) => {
    // Filter out empty strings from arrays
    const cleanedData = {
      ...data,
      tech: tech.filter(Boolean),
      tags: tags.filter(Boolean),
      highlights: highlights.filter(Boolean),
    }

    const formData = new FormData()

    Object.entries(cleanedData).forEach(([key, value]) => {
      if (key === 'tech' || key === 'tags' || key === 'highlights') {
        formData.append(key, JSON.stringify(value))
      } else if (key === 'featured') {
        formData.append(key, value ? 'true' : 'false')
      } else if (value !== undefined && value !== null && value !== '') {
        formData.append(key, String(value))
      }
    })

    // Add image URL if provided
    if (imageUrl) {
      formData.append('imageUrl', imageUrl)
    }

    startTransition(async () => {
      try {
        if (mode === 'edit' && initialData?.id) {
          const result = await updateProject(initialData.id, formData)
          if (result?.error) {
            toast.error(result.error)
          }
        } else {
          const result = await createProject(formData)
          if (result?.error) {
            toast.error(result.error)
          }
        }
      } catch (error) {
        toast.error('Failed to save project')
        console.error(error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Title *
          </label>
          <input
            type="text"
            {...register('title')}
            onChange={handleTitleChange}
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="My Awesome Project"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        {/* Slug */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Slug *
          </label>
          <input
            type="text"
            {...register('slug')}
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="my-awesome-project"
          />
          {errors.slug && (
            <p className="mt-1 text-sm text-red-600">{errors.slug.message}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Category
          </label>
          <input
            type="text"
            {...register('category')}
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Web Development"
          />
        </div>

        {/* Timeline */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Timeline
          </label>
          <input
            type="text"
            {...register('timeline')}
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Jan 2024 - Mar 2024"
          />
        </div>

        {/* Team */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-2">
            Team
          </label>
          <input
            type="text"
            {...register('team')}
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Solo project"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="Short description of the project..."
        />
      </div>

      {/* Summary */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Summary
        </label>
        <textarea
          {...register('summary')}
          rows={3}
          className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="Brief summary..."
        />
      </div>

      {/* Long Description */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Long Description
        </label>
        <textarea
          {...register('longDescription')}
          rows={5}
          className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="Detailed description of the project..."
        />
      </div>

      {/* Tech Stack */}
      <ArrayField
        label="Tech Stack"
        values={tech}
        onChange={setTech}
        placeholder="e.g., React, Node.js, PostgreSQL"
      />

      {/* Tags */}
      <ArrayField
        label="Tags"
        values={tags}
        onChange={setTags}
        placeholder="e.g., Full Stack, E-commerce"
      />

      {/* Highlights */}
      <ArrayField
        label="Highlights"
        values={highlights}
        onChange={setHighlights}
        placeholder="Key achievement or feature"
      />

      {/* Featured Image */}
      <div>
        <ImageUpload
          value={imageUrl}
          onChange={(url) => setImageUrl(url === null ? undefined : url)}
          label="Featured Image"
        />
      </div>

      {/* Status & Featured */}
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="featured"
            {...register('featured')}
            className="w-4 h-4 border-border rounded text-primary focus:ring-2 focus:ring-primary/50"
          />
          <label htmlFor="featured" className="text-sm font-medium text-foreground">
            Featured Project
          </label>
        </div>

        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-foreground">Status:</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="draft"
                {...register('status')}
                className="w-4 h-4 border-border text-primary focus:ring-2 focus:ring-primary/50"
              />
              <span className="text-sm text-foreground">Draft</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="published"
                {...register('status')}
                className="w-4 h-4 border-border text-primary focus:ring-2 focus:ring-primary/50"
              />
              <span className="text-sm text-foreground">Published</span>
            </label>
          </div>
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-4 border-t border-border">
        <button
          type="button"
          onClick={() => router.push('/admin/projects')}
          disabled={isPending}
          className="px-4 py-2 text-foreground bg-muted hover:bg-muted/80 rounded-md transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === 'create' ? 'Create Project' : 'Update Project'}
        </button>
      </div>
    </form>
  )
}
