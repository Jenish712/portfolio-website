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
    <div className="rounded-lg border border-border bg-secondary overflow-hidden">
      {/* Terminal header bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-background/50">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-destructive/60" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
          <div className="w-3 h-3 rounded-full bg-green-500/60" />
        </div>
        <span className="font-mono text-xs text-primary ml-2">&gt;_ skills</span>
      </div>

      {/* Skills content */}
      <div className="p-4 space-y-8">
        {skills.map((skillGroup) => {
          const items = Array.isArray(skillGroup.items)
            ? skillGroup.items
            : []

          return (
            <div key={skillGroup.id}>
              <h3 className="font-mono text-primary text-xs uppercase tracking-wider mb-2">
                {skillGroup.group}
              </h3>
              <div className="flex flex-wrap gap-2">
                {items.map((item, index) => (
                  <span
                    key={index}
                    className="font-mono text-xs bg-background border border-border text-accent px-2 py-1 rounded"
                  >
                    {String(item)}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
