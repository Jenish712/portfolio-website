import { Skill } from '@prisma/client'

interface SkillsSectionProps {
  skills: Skill[]
}

/**
 * Display skills grouped by category
 * Each skill group shows category name and list of skill items
 */
export function SkillsSection({ skills }: SkillsSectionProps) {
  if (!skills || skills.length === 0) {
    return <p className="text-muted-foreground">No skills available.</p>
  }

  return (
    <div className="space-y-8">
      {skills.map((skillGroup) => {
        const items = Array.isArray(skillGroup.items)
          ? skillGroup.items
          : []

        return (
          <div key={skillGroup.id}>
            <h3 className="text-lg font-semibold font-mono mb-3">
              {skillGroup.group}
            </h3>
            <div className="flex flex-wrap gap-2">
              {items.map((item, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-muted text-foreground rounded-md text-sm font-mono border border-border"
                >
                  {String(item)}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
