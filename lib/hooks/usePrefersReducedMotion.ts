'use client'

import { useEffect, useState } from 'react'

/**
 * Hook to detect user's motion preference
 * Returns true if user prefers reduced motion
 * Defaults to true on server to prevent hydration mismatch
 */
export function usePrefersReducedMotion(): boolean {
  // Default to true on server (SSR) to prevent hydration mismatch
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(true)

  useEffect(() => {
    // Check if browser supports matchMedia
    if (!window.matchMedia) {
      setPrefersReducedMotion(false)
      return
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Set initial value
    setPrefersReducedMotion(mediaQuery.matches)

    // Listen for changes
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  return prefersReducedMotion
}
