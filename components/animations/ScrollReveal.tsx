'use client'

import { useState, useEffect, ElementType } from 'react'
import { motion } from 'framer-motion'
import { useIntersectionObserver } from '@/lib/hooks/useIntersectionObserver'
import { useScrollVelocity } from '@/lib/hooks/useScrollVelocity'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'
import { scaleIn, ANIMATION_DURATION, FAST_SCROLL_THRESHOLD } from '@/lib/utils/animations'

interface ScrollRevealProps {
  children: React.ReactNode
  stagger?: number
  reverse?: boolean
  className?: string
  as?: 'div' | 'section'
}

/**
 * ScrollReveal component - reveals content with scale+fade animation on scroll
 * - Respects prefers-reduced-motion
 * - Skips animation during fast scrolling
 * - Optionally reverses animation when scrolling back up
 */
export function ScrollReveal({
  children,
  stagger = 0,
  reverse = true,
  className,
  as = 'div',
}: ScrollRevealProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const { isFastScrolling } = useScrollVelocity(FAST_SCROLL_THRESHOLD)
  const { ref, isIntersecting } = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.2,
  })

  // Track if element has been visible (for non-reverse mode)
  const [hasBeenVisible, setHasBeenVisible] = useState(false)

  useEffect(() => {
    if (isIntersecting && !hasBeenVisible) {
      setHasBeenVisible(true)
    }
  }, [isIntersecting, hasBeenVisible])

  // Determine animation state
  const shouldAnimate = reverse ? isIntersecting : hasBeenVisible

  // Skip animation if user prefers reduced motion or scrolling fast
  if (prefersReducedMotion || isFastScrolling) {
    const Component = as
    return (
      <Component ref={ref} className={className}>
        {children}
      </Component>
    )
  }

  // Use Framer Motion for animation
  const MotionComponent = motion[as] as ElementType

  return (
    <MotionComponent
      ref={ref}
      className={className}
      initial={scaleIn.initial}
      animate={shouldAnimate ? scaleIn.animate : scaleIn.initial}
      transition={{
        duration: ANIMATION_DURATION.slow,
        ease: 'easeInOut',
        delay: stagger,
      }}
    >
      {children}
    </MotionComponent>
  )
}
