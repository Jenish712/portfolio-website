import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getExperienceByIdForAdmin } from '@/lib/dal'
import { ExperienceForm } from '@/components/admin/forms/experience-form'

interface EditExperiencePageProps {
  params: Promise<{ id: string }>
}

export default async function EditExperiencePage({ params }: EditExperiencePageProps) {
  const { id } = await params
  const experience = await getExperienceByIdForAdmin(id)

  if (!experience) {
    notFound()
  }

  // Transform JSON bullets to array
  const experienceWithArray = {
    ...experience,
    bullets: Array.isArray(experience.bullets) ? experience.bullets as string[] : [],
  }

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/admin/experience"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Experience
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Edit Experience</h1>
        <p className="text-muted-foreground mt-1">
          {experience.role} at {experience.org}
        </p>
      </div>

      <ExperienceForm experience={experienceWithArray} />
    </div>
  )
}
