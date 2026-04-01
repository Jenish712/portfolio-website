import { Experience } from '@prisma/client'

interface ExperienceTimelineProps {
  experience: Experience[]
}

/**
 * Display work experience as a vertical timeline
 * Shows role, organization, period, location, and bullet points for each entry
 */
export function ExperienceTimeline({ experience }: ExperienceTimelineProps) {
  if (!experience || experience.length === 0) {
    return <p className="text-muted-foreground">No experience available.</p>
  }

  return (
    <div className="space-y-8">
      {experience.map((entry, index) => {
        const bullets = Array.isArray(entry.bullets) ? entry.bullets : []

        return (
          <div key={entry.id} className="relative pl-8 pb-8 border-l-2 border-primary/30 last:pb-0">
            {/* Timeline dot */}
            <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-primary ring-2 ring-offset-2 ring-offset-background ring-primary/40" />

            {/* Content */}
            <div className="space-y-2">
              {/* Role and Organization */}
              <div>
                <h3 className="text-xl font-semibold text-foreground">{entry.role}</h3>
                <p className="text-primary font-mono text-sm">{entry.org}</p>
              </div>

              {/* Period and Location */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground font-mono">
                <span>{entry.period}</span>
                {entry.location && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>{entry.location}</span>
                  </>
                )}
              </div>

              {/* Responsibilities/Achievements */}
              {bullets.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {bullets.map((bullet, bulletIndex) => {
                    // Handle nested bullets (if bullet is an object with nested items)
                    if (typeof bullet === 'object' && bullet !== null) {
                      const bulletObj = bullet as { text?: string; items?: string[] }
                      return (
                        <li key={bulletIndex} className="flex gap-2">
                          <span className="text-primary mt-1">▸</span>
                          <div className="flex-1 text-muted-foreground text-sm">
                            {bulletObj.text && <span>{bulletObj.text}</span>}
                            {bulletObj.items && bulletObj.items.length > 0 && (
                              <ul className="mt-1 ml-4 space-y-1">
                                {bulletObj.items.map((item, itemIndex) => (
                                  <li key={itemIndex} className="flex gap-2 text-sm">
                                    <span className="text-muted-foreground">-</span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </li>
                      )
                    }

                    // Simple string bullet
                    return (
                      <li key={bulletIndex} className="flex gap-2">
                        <span className="text-primary mt-1">▸</span>
                        <span className="flex-1 text-muted-foreground text-sm">{String(bullet)}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
