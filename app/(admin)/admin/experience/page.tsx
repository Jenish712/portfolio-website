import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getExperiencesForAdmin } from '@/lib/dal'
import { ExperienceList } from '@/components/admin/lists/experience-list'

export default async function AdminExperiencePage() {
  const experiences = await getExperiencesForAdmin()

  // Transform JSON bullets to arrays
  const experiencesWithArrays = experiences.map(exp => ({
    ...exp,
    bullets: Array.isArray(exp.bullets) ? exp.bullets as string[] : [],
  }))

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Experience</h1>
          <p className="text-muted-foreground mt-1">
            Manage your work experience timeline
          </p>
        </div>
        <Link
          href="/admin/experience/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Experience
        </Link>
      </div>

      <ExperienceList experiences={experiencesWithArrays} />
    </div>
  )
}
