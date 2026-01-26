import { ThemeToggle } from './theme-toggle'
import { NavLinks } from './nav-links'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function Navigation() {
  return (
    <nav
      aria-label="Main navigation"
      className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="font-mono text-xl font-bold">
              <span className="text-primary">&lt;</span>
              <span className="text-foreground">JG</span>
              <span className="text-primary">/&gt;</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <NavLinks links={navLinks} />
            </div>
          </div>
          <ThemeToggle />
        </div>
        {/* Mobile navigation */}
        <div className="md:hidden mt-4 flex items-center gap-6">
          <NavLinks links={navLinks} />
        </div>
      </div>
    </nav>
  )
}
