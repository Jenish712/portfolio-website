'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'

// Extend window interface for global Lenis instance
declare global {
  interface Window {
    __lenis?: Lenis
  }
}

interface SmoothScrollProps {
  children: React.ReactNode
}

/**
 * Global smooth scroll wrapper using Lenis
 * Honors prefers-reduced-motion preference
 * Provides global scrollToAnchor helper for programmatic scrolling
 */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    // Skip smooth scroll if user prefers reduced motion
    if (prefersReducedMotion) return

    // Initialize Lenis
    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.2,
      smoothWheel: true,
      autoRaf: true, // Lenis handles requestAnimationFrame internally
    })

    // Store on window for programmatic access (e.g., anchor links)
    window.__lenis = lenis

    return () => {
      lenis.destroy()
      delete window.__lenis
    }
  }, [prefersReducedMotion])

  // Render children without wrapper (no extra DOM element)
  return <>{children}</>
}

/**
 * Helper function to scroll to an anchor element
 * Uses Lenis if available, falls back to native scrollIntoView
 *
 * @param id - Element ID to scroll to
 * @param offset - Offset in pixels (negative = scroll higher, for sticky headers)
 */
export function scrollToAnchor(id: string, offset: number = 0) {
  const element = document.getElementById(id)
  if (!element) return

  const lenis = window.__lenis

  if (lenis) {
    // Use Lenis smooth scroll
    const targetPosition = element.offsetTop + offset
    lenis.scrollTo(targetPosition)
  } else {
    // Fallback to native scrollIntoView
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
