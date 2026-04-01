import type { About } from '@prisma/client'
import { KineticHeading } from '@/components/animations/KineticHeading'

interface HeroSectionProps {
  data: About | null
}

export function HeroSection({ data }: HeroSectionProps) {
  if (!data) {
    return (
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <p className="text-muted-foreground">About information not available.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="relative py-16 md:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_70%)] pointer-events-none" />
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <p className="font-mono text-primary text-sm mb-3 opacity-80">
            // embedded software developer
          </p>
          <KineticHeading
            text={data.name}
            className="text-4xl md:text-5xl lg:text-6xl font-bold font-mono mb-4 text-foreground"
          />
          <p className="text-xl md:text-2xl text-muted-foreground mb-4">
            {data.title}
          </p>
          {data.location && (
            <p className="text-sm text-muted-foreground mb-6">
              {data.location}
            </p>
          )}
          <p className="text-lg text-foreground/90 leading-relaxed">
            {data.summary}
          </p>
        </div>
      </div>
    </section>
  )
}
