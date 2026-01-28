'use client'

import { useState, useOptimistic } from 'react'
import toast from 'react-hot-toast'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Pencil, Trash2, Plus, Check, X } from 'lucide-react'
import { createSkill, updateSkill, deleteSkill, reorderSkills } from '@/app/actions/skills'
import { DeleteDialog } from '@/components/admin/ui/delete-dialog'

type Skill = {
  id: string
  group: string
  items: string[]
  order: number
}

interface SortableSkillItemProps {
  skill: Skill
  onEdit: (skill: Skill) => void
  onDelete: (skill: Skill) => void
}

function SortableSkillItem({ skill, onEdit, onDelete }: SortableSkillItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: skill.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-card border border-border rounded-lg p-4 mb-3"
    >
      <div className="flex items-start gap-3">
        <button
          {...attributes}
          {...listeners}
          className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="w-5 h-5" />
        </button>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-foreground">{skill.group}</h3>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(skill)}
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(skill)}
                className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {skill.items.map((item, idx) => (
              <span
                key={idx}
                className="px-2 py-1 text-sm bg-muted rounded-md text-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

interface SkillEditorProps {
  skill: Skill | null
  onSave: (data: { group: string; items: string[] }) => Promise<void>
  onCancel: () => void
}

function SkillEditor({ skill, onSave, onCancel }: SkillEditorProps) {
  const [group, setGroup] = useState(skill?.group || '')
  const [items, setItems] = useState<string[]>(skill?.items || [''])
  const [isSaving, setIsSaving] = useState(false)

  function addItem() {
    setItems([...items, ''])
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index))
  }

  function updateItem(index: number, value: string) {
    setItems(items.map((v, i) => i === index ? value : v))
  }

  async function handleSave() {
    const filteredItems = items.filter(i => i.trim() !== '')
    if (!group.trim()) {
      toast.error('Group name is required')
      return
    }
    if (filteredItems.length === 0) {
      toast.error('At least one skill item is required')
      return
    }

    setIsSaving(true)
    try {
      await onSave({ group: group.trim(), items: filteredItems })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-card border border-primary rounded-lg p-4 mb-3">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Group Name
          </label>
          <input
            type="text"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            placeholder="e.g., Frontend, Backend, DevOps"
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Skills
          </label>
          <div className="space-y-2">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateItem(index, e.target.value)}
                  placeholder="Enter skill"
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="p-2 text-muted-foreground hover:text-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80"
            >
              <Plus className="w-4 h-4" />
              Add skill
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            <Check className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface SortableSkillListProps {
  skills: Skill[]
}

export function SortableSkillList({ skills: initialSkills }: SortableSkillListProps) {
  const [skills, setOptimisticSkills] = useOptimistic(initialSkills)
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over || active.id === over.id) return

    const oldIndex = skills.findIndex((s) => s.id === active.id)
    const newIndex = skills.findIndex((s) => s.id === over.id)

    const reordered = arrayMove(skills, oldIndex, newIndex)
    setOptimisticSkills(reordered)

    try {
      await reorderSkills(reordered.map((s) => s.id))
      toast.success('Order updated')
    } catch (error) {
      toast.error('Failed to update order')
    }
  }

  async function handleCreate(data: { group: string; items: string[] }) {
    try {
      await createSkill({ ...data, order: skills.length })
      toast.success('Skill group created')
      setIsCreating(false)
    } catch (error) {
      toast.error('Failed to create skill group')
    }
  }

  async function handleUpdate(data: { group: string; items: string[] }) {
    if (!editingSkill) return

    try {
      await updateSkill(editingSkill.id, { ...data, order: editingSkill.order })
      toast.success('Skill group updated')
      setEditingSkill(null)
    } catch (error) {
      toast.error('Failed to update skill group')
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return

    setOptimisticSkills(skills.filter((s) => s.id !== deleteTarget.id))
    try {
      await deleteSkill(deleteTarget.id)
      toast.success('Skill group deleted')
    } catch (error) {
      toast.error('Failed to delete skill group')
    }
    setDeleteTarget(null)
  }

  return (
    <div>
      {/* Add new button */}
      {!isCreating && (
        <button
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Skill Group
        </button>
      )}

      {/* Create form */}
      {isCreating && (
        <SkillEditor
          skill={null}
          onSave={handleCreate}
          onCancel={() => setIsCreating(false)}
        />
      )}

      {/* Sortable list */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={skills.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          {skills.map((skill) =>
            editingSkill?.id === skill.id ? (
              <SkillEditor
                key={skill.id}
                skill={skill}
                onSave={handleUpdate}
                onCancel={() => setEditingSkill(null)}
              />
            ) : (
              <SortableSkillItem
                key={skill.id}
                skill={skill}
                onEdit={setEditingSkill}
                onDelete={setDeleteTarget}
              />
            )
          )}
        </SortableContext>
      </DndContext>

      {skills.length === 0 && !isCreating && (
        <div className="text-center py-12 text-muted-foreground">
          No skill groups yet. Click "Add Skill Group" to create one.
        </div>
      )}

      <DeleteDialog
        isOpen={!!deleteTarget}
        title="Delete Skill Group"
        description={`Are you sure you want to delete "${deleteTarget?.group}"? This can be undone within 30 days.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
