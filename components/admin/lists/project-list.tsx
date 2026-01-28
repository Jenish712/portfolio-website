'use client'

import { useState, useOptimistic } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { Pencil, Trash2, Copy, Eye, EyeOff } from 'lucide-react'
import { deleteProject, toggleProjectStatus, bulkDeleteProjects, bulkUpdateProjectStatus, duplicateProject } from '@/app/actions/projects'
import { DeleteDialog } from '@/components/admin/ui/delete-dialog'
import { BulkActionsToolbar } from '@/components/admin/ui/bulk-actions-toolbar'

type Project = {
  id: string
  title: string
  slug: string
  status: 'draft' | 'published'
  featured: boolean
  category: string | null
  updatedAt: Date
  gallery: { src: string; alt: string }[]
}

interface ProjectListProps {
  projects: Project[]
}

export function ProjectList({ projects: initialProjects }: ProjectListProps) {
  const [projects, setOptimisticProjects] = useOptimistic(initialProjects)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all')

  const filteredProjects = projects.filter(p => {
    if (statusFilter === 'all') return true
    return p.status === statusFilter
  })

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAll() {
    if (selected.size === filteredProjects.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filteredProjects.map(p => p.id)))
    }
  }

  async function handleDelete(id: string) {
    setOptimisticProjects(projects.filter(p => p.id !== id))
    try {
      await deleteProject(id)
      toast.success('Project deleted')
    } catch (error) {
      toast.error('Failed to delete project')
    }
    setDeleteTarget(null)
  }

  async function handleToggleStatus(id: string) {
    const project = projects.find(p => p.id === id)
    if (!project) return

    setOptimisticProjects(projects.map(p =>
      p.id === id ? { ...p, status: p.status === 'published' ? 'draft' : 'published' } : p
    ))

    try {
      const result = await toggleProjectStatus(id)
      toast.success(`Project ${result.status}`)
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  async function handleDuplicate(id: string) {
    try {
      await duplicateProject(id)
      toast.success('Project duplicated')
    } catch (error) {
      toast.error('Failed to duplicate project')
    }
  }

  async function handleBulkDelete() {
    const ids = Array.from(selected)
    setOptimisticProjects(projects.filter(p => !selected.has(p.id)))
    setSelected(new Set())
    setBulkDeleteOpen(false)

    try {
      await bulkDeleteProjects(ids)
      toast.success(`${ids.length} projects deleted`)
    } catch (error) {
      toast.error('Failed to delete projects')
    }
  }

  async function handleBulkPublish() {
    const ids = Array.from(selected)
    setOptimisticProjects(projects.map(p =>
      selected.has(p.id) ? { ...p, status: 'published' as const } : p
    ))
    setSelected(new Set())

    try {
      await bulkUpdateProjectStatus(ids, 'published')
      toast.success(`${ids.length} projects published`)
    } catch (error) {
      toast.error('Failed to publish projects')
    }
  }

  async function handleBulkUnpublish() {
    const ids = Array.from(selected)
    setOptimisticProjects(projects.map(p =>
      selected.has(p.id) ? { ...p, status: 'draft' as const } : p
    ))
    setSelected(new Set())

    try {
      await bulkUpdateProjectStatus(ids, 'draft')
      toast.success(`${ids.length} projects unpublished`)
    } catch (error) {
      toast.error('Failed to unpublish projects')
    }
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-2 bg-card border border-border rounded-md text-sm text-foreground"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <span className="text-sm text-muted-foreground">
          {filteredProjects.length} projects
        </span>
      </div>

      {/* Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="w-12 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.size === filteredProjects.length && filteredProjects.length > 0}
                  onChange={selectAll}
                  className="rounded border-border"
                />
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Project</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Featured</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Updated</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredProjects.map((project) => (
              <tr key={project.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(project.id)}
                    onChange={() => toggleSelect(project.id)}
                    className="rounded border-border"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {project.gallery[0] && (
                      <div className="relative w-12 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
                        <Image
                          src={project.gallery[0].src}
                          alt={project.gallery[0].alt}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-foreground">{project.title}</p>
                      <p className="text-sm text-muted-foreground">{project.category || 'No category'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                    project.status === 'published'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                  }`}>
                    {project.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {project.featured && (
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">
                      Featured
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {new Date(project.updatedAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/projects/${project.id}/edit`}
                      className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleToggleStatus(project.id)}
                      className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                      title={project.status === 'published' ? 'Unpublish' : 'Publish'}
                    >
                      {project.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleDuplicate(project.id)}
                      className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ id: project.id, title: project.title })}
                      className="p-2 text-muted-foreground hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No projects found
        </div>
      )}

      {/* Delete confirmation */}
      <DeleteDialog
        isOpen={!!deleteTarget}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This can be undone within 30 days.`}
        onConfirm={async () => {
          if (deleteTarget) await handleDelete(deleteTarget.id)
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Bulk delete confirmation */}
      <DeleteDialog
        isOpen={bulkDeleteOpen}
        title="Delete Selected Projects"
        description={`Are you sure you want to delete ${selected.size} projects? This can be undone within 30 days.`}
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />

      {/* Bulk actions toolbar */}
      <BulkActionsToolbar
        selectedCount={selected.size}
        onDelete={() => setBulkDeleteOpen(true)}
        onPublish={handleBulkPublish}
        onUnpublish={handleBulkUnpublish}
        onClearSelection={() => setSelected(new Set())}
      />
    </div>
  )
}
