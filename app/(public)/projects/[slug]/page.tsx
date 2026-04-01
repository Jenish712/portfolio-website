import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { getProjectBySlug } from '@/lib/queries/projects'
import { highlightCode } from '@/lib/shiki'
import { CodeBlock } from '@/components/code-block'
import { ProjectGallery } from '@/components/project-gallery'

interface ProjectPageProps {
  params: { slug: string }
}

// Pre-render all project slugs at build time
export async function generateStaticParams() {
  const projects = await prisma.project.findMany({
    where: { status: 'published' },
    select: { slug: true }
  })
  return projects.map(p => ({ slug: p.slug }))
}

// Generate SEO metadata per project
export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = await getProjectBySlug(params.slug)
  if (!project) return { title: 'Project Not Found' }

  return {
    title: project.title,
    description: project.summary || project.description?.slice(0, 160) || '',
    openGraph: {
      title: project.title,
      description: project.summary || undefined,
      type: 'article',
    }
  }
}

// ISR: Revalidate every 24 hours
export const revalidate = 86400

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = await getProjectBySlug(params.slug)

  if (!project) {
    notFound()
  }

  // Process sections with syntax-highlighted code snippets
  const sectionsWithHighlightedCode = await Promise.all(
    project.sections.map(async (section) => ({
      ...section,
      snippets: await Promise.all(
        section.snippets.map(async (snippet) => ({
          ...snippet,
          highlightedCode: await highlightCode(snippet.code, snippet.language)
        }))
      )
    }))
  )

  // Parse tech stack and tags from JSON
  const techStack = Array.isArray(project.tech) ? project.tech as string[] : []
  const tags = Array.isArray(project.tags) ? project.tags as string[] : []

  return (
    <article className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
            <Link href="/projects" className="hover:text-primary transition-colors">
              Projects
            </Link>
            <span>/</span>
            <span>{project.title}</span>
          </div>

          <h1 className="text-4xl font-bold text-foreground">{project.title}</h1>

          {project.category && (
            <p className="text-lg text-muted-foreground font-mono">{project.category}</p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-xs text-primary border border-primary/30 px-2 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Description */}
        {(project.description || project.longDescription) && (
          <section className="mb-8 prose prose-invert max-w-none">
            <p className="text-lg text-foreground leading-relaxed">
              {project.longDescription || project.description}
            </p>
          </section>
        )}

        {/* Tech Stack */}
        {techStack.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Tech Stack</h2>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-xs bg-secondary border border-border text-accent px-2 py-1 rounded"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Metrics */}
        {project.metrics.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Key Metrics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {project.metrics.map((metric) => (
                <div key={metric.id} className="p-4 bg-secondary rounded-lg border border-border">
                  <div className="text-2xl font-bold text-primary">{metric.value}</div>
                  <div className="text-sm text-muted-foreground font-mono">{metric.label}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Links */}
        {project.links.length > 0 && (
          <section className="mb-8">
            <div className="flex flex-wrap gap-4">
              {project.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Gallery */}
        {project.gallery.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-6">Gallery</h2>
            <ProjectGallery images={project.gallery} />
          </section>
        )}

        {/* Detail Sections with Code Snippets */}
        {sectionsWithHighlightedCode.length > 0 && (
          <div className="space-y-12">
            {sectionsWithHighlightedCode.map((section) => (
              <section key={section.id} className="space-y-6">
                <h2 className="text-2xl font-semibold text-foreground">{section.heading}</h2>

                {/* Section body */}
                {Array.isArray(section.body) && section.body.length > 0 && (
                  <div className="prose prose-invert max-w-none">
                    {(section.body as string[]).map((paragraph, idx) => (
                      <p key={idx} className="text-foreground leading-relaxed mb-4">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {/* Section bullets */}
                {section.bullets && Array.isArray(section.bullets) && (section.bullets as any[]).length > 0 && (
                  <ul className="space-y-2 list-disc list-inside text-foreground">
                    {(section.bullets as string[]).map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {/* Code snippets */}
                {section.snippets.length > 0 && (
                  <div className="space-y-4">
                    {section.snippets.map((snippet) => (
                      <CodeBlock
                        key={snippet.id}
                        title={snippet.title}
                        html={snippet.highlightedCode}
                      />
                    ))}
                  </div>
                )}

                {/* Section image */}
                {section.image && typeof section.image === 'object' && 'src' in section.image && (
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-secondary border border-border">
                    <Image
                      src={(section.image as any).src}
                      alt={(section.image as any).alt || section.heading}
                      fill
                      sizes="(max-width: 768px) 100vw, 900px"
                      className="object-cover"
                    />
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {/* Timeline and Team (if provided) */}
        <footer className="mt-12 pt-8 border-t border-border flex flex-wrap gap-8 text-sm text-muted-foreground font-mono">
          {project.timeline && (
            <div>
              <span className="font-semibold">Timeline:</span> {project.timeline}
            </div>
          )}
          {project.team && (
            <div>
              <span className="font-semibold">Team:</span> {project.team}
            </div>
          )}
        </footer>
      </div>
    </article>
  )
}
