import { getSocialLinks } from '@/lib/queries/about'
import { Github, Linkedin, Mail } from 'lucide-react'
import { cn } from '@/lib/utils'

// Map icon names from database to Lucide icons
const iconMap = {
  Github: Github,
  Linkedin: Linkedin,
  Mail: Mail,
}

export async function Footer() {
  const socialLinks = await getSocialLinks()
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Social Links */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => {
              const Icon = iconMap[social.icon as keyof typeof iconMap]
              if (!Icon) return null

              return (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className={cn("p-2 rounded-md text-muted-foreground hover:text-primary transition-colors")}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              )
            })}
          </div>

          {/* Copyright */}
          <div className="text-sm text-muted-foreground font-mono">
            &copy; {currentYear} <span className="text-foreground">Jenish Gajera</span>. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  )
}
