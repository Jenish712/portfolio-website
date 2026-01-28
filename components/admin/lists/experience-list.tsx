'use client'

import { useState, useOptimistic } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Pencil, Trash2, GripVertical } from 'lucide-react'
import { deleteExperience } from '@/app/actions/experience'
import { DeleteDialog } from '@/components/admin/ui/delete-dialog'

type Experience = {
  id: string
  role: string
  org: string
  period: string
  order: number
}

interface ExperienceListProps {
  experiences: Experience[]
}

export function ExperienceList({ experiences: initialExperiences }: ExperienceListProps) {
  const [experiences, setOptimisticExperiences] = useOptimistic(initialExperiences)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; role: string; org: string } | null>(null)

  async function handleDelete(id: string) {
    setOptimisticExperiences(experiences.filter(e => e.id !== id))
    try {
      await deleteExperience(id)
      toast.success('Experience deleted')
    } catch (error) {
      toast.error('Failed to delete experience')
    }
    setDeleteTarget(null)
  }

  return (
    <div>
      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="w-12 px-4 py-3"></th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Role</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Organization</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Period</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {experiences.map((exp) => (
              <tr key={exp.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{exp.role}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {exp.org}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {exp.period}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/experience/${exp.id}/edit`}
                      className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => setDeleteTarget({ id: exp.id, role: exp.role, org: exp.org })}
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

      {experiences.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No experience entries yet
        </div>
      )}

      <DeleteDialog
        isOpen={!!deleteTarget}
        title="Delete Experience"
        description={`Are you sure you want to delete "${deleteTarget?.role} at ${deleteTarget?.org}"? This can be undone within 30 days.`}
        onConfirm={async () => {
          if (deleteTarget) {
            await handleDelete(deleteTarget.id)
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
