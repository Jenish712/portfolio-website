import Link from 'next/link'
import { HeroSection } from '@/components/hero-section'
import { ProjectCard } from '@/components/project-card'
import { ScrollReveal } from '@/components/animations/ScrollReveal'
import { ParallaxSection } from '@/components/animations/ParallaxSection'
import { getAboutData } from '@/lib/queries/about'
import { getFeaturedProjects } from '@/lib/queries/projects'

export default async function HomePage() {
  const [aboutData, featuredProjects] = await Promise.all([
    getAboutData(),
    getFeaturedProjects(),
  ])

  return (
    <>
      <HeroSection data={aboutData} />

      <ScrollReveal>
        <section aria-labelledby="featured-heading" className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 id="featured-heading" className="text-3xl font-bold font-mono mb-8">
              Featured Work
            </h2>

            {featuredProjects.length > 0 ? (
              <>
                <ParallaxSection offset={0.15}>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {featuredProjects.map((project) => (
                      <ProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                </ParallaxSection>

                <ScrollReveal stagger={0.1}>
                  <div className="text-center">
                    <Link
                      href="/projects"
                      className="inline-block px-6 py-3 font-mono text-sm border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      View All Projects →
                    </Link>
                  </div>
                </ScrollReveal>
              </>
            ) : (
              <p className="text-muted-foreground text-center py-12">
                Featured projects coming soon.
              </p>
            )}
          </div>
        </section>
      </ScrollReveal>
    </>
  )
}
