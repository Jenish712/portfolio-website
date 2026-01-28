import { ProjectForm } from '@/components/admin/forms/project-form'

export const metadata = {
  title: 'New Project | Admin',
}

export default function NewProjectPage() {
  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Create New Project</h1>
        <p className="text-muted-foreground mt-1">
          Add a new project to your portfolio
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <ProjectForm mode="create" />
      </div>
    </div>
  )
}
