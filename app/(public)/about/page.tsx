import { Metadata } from 'next'
import Link from 'next/link'
import { getAboutData, getSocialLinks } from '@/lib/queries/about'
import { getSkills } from '@/lib/queries/skills'
import { getExperience } from '@/lib/queries/experience'
import { AboutSidebar } from '@/components/about-sidebar'
import { SkillsSection } from '@/components/skills-section'
import { ExperienceTimeline } from '@/components/experience-timeline'
import { ScrollReveal } from '@/components/animations/ScrollReveal'

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about my background, skills, and professional experience in software development',
}

export default async function AboutPage() {
  // Fetch all data in parallel for optimal performance
  const [about, skills, experience, socials] = await Promise.all([
    getAboutData(),
    getSkills(),
    getExperience(),
    getSocialLinks(),
  ])

  if (!about) {
    return (
      <div className="container mx-auto px-4 py-16">
        <p className="text-muted-foreground">About information not available.</p>
      </div>
    )
  }

  const sections = [
    { id: 'bio', label: 'Bio' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
  ]

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold font-mono text-foreground mb-8">
        About
      </h1>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar navigation - hidden on mobile, sticky on desktop */}
        <aside className="hidden md:block w-48 shrink-0">
          <AboutSidebar sections={sections} />
        </aside>

        {/* Main content */}
        <main className="flex-1 space-y-16">
          {/* Bio Section */}
          <ScrollReveal>
            <section id="bio" className="scroll-mt-8">
              <h2 className="text-2xl font-bold font-mono mb-4 border-b border-border pb-2">
                Bio
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-3xl font-bold text-foreground mb-1">
                    {about.name}
                  </h3>
                  <p className="text-xl text-muted-foreground font-mono">
                    {about.title}
                  </p>
                </div>

                {about.location && (
                  <p className="text-muted-foreground flex items-center gap-2">
                    <span aria-label="Location">📍</span>
                    {about.location}
                  </p>
                )}

                <div className="prose prose-neutral dark:prose-invert max-w-none">
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {about.summary}
                  </p>
                </div>

                {/* Social Links */}
                {socials && socials.length > 0 && (
                  <div className="pt-4">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                      Connect
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {socials.map((social) => (
                        <Link
                          key={social.id}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-md transition-colors font-mono text-sm border border-border"
                        >
                          <span aria-hidden="true">{social.icon}</span>
                          <span>{social.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {about.email && (
                  <div className="pt-2">
                    <Link
                      href={`mailto:${about.email}`}
                      className="text-primary hover:underline font-mono"
                    >
                      {about.email}
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </ScrollReveal>

          {/* Skills Section */}
          <ScrollReveal stagger={0.05}>
            <section id="skills" className="scroll-mt-8">
              <h2 className="text-2xl font-bold font-mono mb-4 border-b border-border pb-2">
                Skills
              </h2>
              <SkillsSection skills={skills} />
            </section>
          </ScrollReveal>

          {/* Experience Section */}
          <ScrollReveal stagger={0.1}>
            <section id="experience" className="scroll-mt-8">
              <h2 className="text-2xl font-bold font-mono mb-4 border-b border-border pb-2">
                Experience
              </h2>
              <ExperienceTimeline experience={experience} />
            </section>
          </ScrollReveal>
        </main>
      </div>
    </div>
  )
}
