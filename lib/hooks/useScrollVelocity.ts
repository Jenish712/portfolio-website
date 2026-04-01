'use client'

import { useEffect, useState } from 'react'

/**
 * Hook to track scroll velocity in pixels per second
 * Useful for skipping animations during fast scrolling
 */
export function useScrollVelocity(threshold = 1000): { velocity: number; isFastScrolling: boolean } {
  const [velocity, setVelocity] = useState(0)

  useEffect(() => {
    let lastScrollY = window.scrollY
    let lastTimestamp = performance.now()
    let rafId: number

    const updateVelocity = () => {
      const now = performance.now()
      const currentScrollY = window.scrollY

      // Calculate time delta in seconds
      const timeDelta = (now - lastTimestamp) / 1000

      // Prevent division by zero
      if (timeDelta > 0) {
        // Calculate velocity in pixels per second
        const scrollDelta = Math.abs(currentScrollY - lastScrollY)
        const currentVelocity = scrollDelta / timeDelta

        setVelocity(currentVelocity)
      }

      lastScrollY = currentScrollY
      lastTimestamp = now

      rafId = requestAnimationFrame(updateVelocity)
    }

    rafId = requestAnimationFrame(updateVelocity)

    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [])

  return {
    velocity,
    isFastScrolling: velocity > threshold,
  }
}
