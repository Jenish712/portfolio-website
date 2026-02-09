'use client'

import { useEffect, useState } from 'react'
import { scrollToAnchor } from '@/components/animations/SmoothScroll'

interface AboutSidebarProps {
  sections: { id: string; label: string }[]
}

/**
 * Sticky sidebar navigation with scroll spy functionality
 * Uses IntersectionObserver to detect and highlight active section
 */
export function AboutSidebar({ sections }: AboutSidebarProps) {
  const [activeSection, setActiveSection] = useState(sections[0]?.id || '')

  useEffect(() => {
    // IntersectionObserver configuration
    // rootMargin adjusts when section becomes "active" - top 20%, bottom 80%
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      {
        rootMargin: '-20% 0px -80% 0px',
        threshold: 0
      }
    )

    // Observe all section elements
    sections.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => observer.disconnect()
  }, [sections])

  const scrollToSection = (id: string) => {
    // Use Lenis smooth scroll with offset for sticky header spacing
    scrollToAnchor(id, -32)
  }

  return (
    <nav className="sticky top-8" aria-label="About page navigation">
      <ul className="space-y-1">
        {sections.map(({ id, label }) => (
          <li key={id}>
            <button
              onClick={() => scrollToSection(id)}
              className={`block w-full text-left px-4 py-2 rounded-md transition-colors font-mono text-sm ${
                activeSection === id
                  ? 'font-bold text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
              aria-current={activeSection === id ? 'location' : undefined}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
