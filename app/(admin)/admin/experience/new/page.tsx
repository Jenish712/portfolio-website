import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ExperienceForm } from '@/components/admin/forms/experience-form'

export default function NewExperiencePage() {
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
        <h1 className="text-3xl font-bold text-foreground">Add Experience</h1>
        <p className="text-muted-foreground mt-1">
          Add a new work experience entry
        </p>
      </div>

      <ExperienceForm />
    </div>
  )
}
