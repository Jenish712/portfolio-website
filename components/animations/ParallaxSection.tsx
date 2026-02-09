'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'

interface ParallaxSectionProps {
  children: React.ReactNode
  offset?: number
  className?: string
}

/**
 * ParallaxSection component - creates parallax depth effect
 * - Uses Framer Motion's useScroll for scroll-based animation
 * - Respects prefers-reduced-motion
 * - Configurable offset for parallax intensity
 */
export function ParallaxSection({
  children,
  offset = 0.3,
  className,
}: ParallaxSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], ['0%', `${offset * 100}%`])

  // Skip parallax if user prefers reduced motion
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden' }}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  )
}
