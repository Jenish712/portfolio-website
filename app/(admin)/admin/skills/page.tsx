import { getSkillsForAdmin } from '@/lib/dal'
import { SortableSkillList } from '@/components/admin/lists/sortable-skill-list'

export default async function AdminSkillsPage() {
  const skills = await getSkillsForAdmin()

  // Transform JSON items to arrays
  const skillsWithArrays = skills.map(skill => ({
    ...skill,
    items: Array.isArray(skill.items) ? skill.items as string[] : [],
  }))

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Skills</h1>
        <p className="text-muted-foreground mt-1">
          Manage your skill groups. Drag to reorder.
        </p>
      </div>

      <SortableSkillList skills={skillsWithArrays} />
    </div>
  )
}
