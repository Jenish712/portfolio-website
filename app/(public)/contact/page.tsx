import { Metadata } from 'next'
import { ContactForm } from '@/components/contact-form'
import { getSocialLinks, getAboutData } from '@/lib/queries/about'
import { ScrollReveal } from '@/components/animations/ScrollReveal'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch - send me a message or connect on social media.',
}

export default async function ContactPage() {
  const [about, socials] = await Promise.all([
    getAboutData(),
    getSocialLinks(),
  ])

  return (
    <div className="max-w-4xl mx-auto">
      <ScrollReveal>
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Get in Touch</h1>
          <p className="text-muted-foreground">
            Have a question or want to work together? Send me a message and I'll get back to you as soon as possible.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Contact Form - Takes 2/3 of space */}
        <ScrollReveal stagger={0.1}>
          <div className="md:col-span-2">
            <ContactForm />
          </div>
        </ScrollReveal>

        {/* Alternative Contact Methods - Takes 1/3 of space */}
        <ScrollReveal stagger={0.15}>
          <aside className="space-y-6">
            <div>
              <h2 className="font-semibold text-lg mb-4">Other Ways to Connect</h2>

              {about?.email && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Email Directly</h3>
                  <a
                    href={`mailto:${about.email}`}
                    className="text-primary hover:underline break-all"
                  >
                    {about.email}
                  </a>
                </div>
              )}

              {socials.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">Social Links</h3>
                  <div className="space-y-2">
                    {socials.map((social) => (
                      <a
                        key={social.id}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-primary hover:underline"
                      >
                        <span className="text-muted-foreground">&rarr;</span>
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-muted/50 rounded-lg text-sm">
              <p className="text-muted-foreground">
                I typically respond within 24-48 hours. For urgent matters, feel free to reach out via social media.
              </p>
            </div>
          </aside>
        </ScrollReveal>
      </div>
    </div>
  )
}
