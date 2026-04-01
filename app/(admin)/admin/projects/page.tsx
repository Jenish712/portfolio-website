import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getProjectsForAdmin } from '@/lib/dal'
import { ProjectList } from '@/components/admin/lists/project-list'

export default async function AdminProjectsPage() {
  const projects = await getProjectsForAdmin()

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage your portfolio projects
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div>

      <ProjectList projects={projects} />
    </div>
  )
}
