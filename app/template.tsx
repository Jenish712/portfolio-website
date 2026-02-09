'use client'

import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'
import { fadeInUp, ANIMATION_DURATION } from '@/lib/utils/animations'

interface TemplateProps {
  children: React.ReactNode
}

/**
 * Page transition template for all routes
 * Applies enter-only animation (fade + upward slide)
 * Honors prefers-reduced-motion preference
 */
export default function Template({ children }: TemplateProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  // No animation for users who prefer reduced motion
  if (prefersReducedMotion) {
    return <>{children}</>
  }

  // Animate page entry with fade + upward slide
  return (
    <motion.div
      initial={fadeInUp.initial}
      animate={fadeInUp.animate}
      transition={{
        duration: ANIMATION_DURATION.normal,
        ease: 'easeInOut',
      }}
    >
      {children}
    </motion.div>
  )
}
