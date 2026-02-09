'use client'

import { createElement } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'
import { ANIMATION_DURATION } from '@/lib/utils/animations'

interface KineticHeadingProps {
  text: string
  className?: string
  as?: 'h1' | 'h2' | 'h3'
}

/**
 * KineticHeading component - animates heading with word-by-word stagger
 * - Creates kinetic typography effect on page load
 * - Respects prefers-reduced-motion
 * - Configurable heading level (h1, h2, h3)
 */
export function KineticHeading({
  text,
  className,
  as = 'h1',
}: KineticHeadingProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  // Skip animation if user prefers reduced motion
  if (prefersReducedMotion) {
    return createElement(as, { className }, text)
  }

  // Split text into words
  const words = text.split(' ')

  // Create heading with animated word spans
  return createElement(
    as,
    { className },
    words.map((word, i) => (
      <motion.span
        key={`${word}-${i}`}
        style={{
          display: 'inline-block',
          marginRight: i < words.length - 1 ? '0.25em' : undefined,
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: ANIMATION_DURATION.slow,
          delay: i * 0.08,
          ease: 'easeOut',
        }}
      >
        {word}
      </motion.span>
    ))
  )
}
