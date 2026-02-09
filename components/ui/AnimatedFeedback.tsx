'use client'

import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'
import { cn } from '@/lib/utils'

/**
 * Animated checkmark icon for success states
 * Draws in with path animation
 */
export function AnimatedCheckmark({
  size = 48,
  className,
}: {
  size?: number
  className?: string
}) {
  const prefersReducedMotion = usePrefersReducedMotion()

  if (prefersReducedMotion) {
    // Static checkmark without animation
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="hsl(var(--chart-2))"
          opacity="0.1"
        />
        <path
          d="M8 12.5l2.5 2.5 5.5-5.5"
          stroke="hsl(var(--chart-2))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      {/* Circle that scales in */}
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        fill="hsl(var(--chart-2))"
        opacity="0.1"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      />
      {/* Checkmark path that draws in */}
      <motion.path
        d="M8 12.5l2.5 2.5 5.5-5.5"
        stroke="hsl(var(--chart-2))"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.2, ease: 'easeOut' }}
      />
    </svg>
  )
}

/**
 * Animated error icon with shake effect
 * Shows X mark with shake animation
 */
export function AnimatedError({
  size = 48,
  className,
}: {
  size?: number
  className?: string
}) {
  const prefersReducedMotion = usePrefersReducedMotion()

  if (prefersReducedMotion) {
    // Static X without animation
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="hsl(var(--destructive))"
          opacity="0.1"
        />
        <path
          d="M15 9l-6 6M9 9l6 6"
          stroke="hsl(var(--destructive))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <motion.div
      animate={{ x: [0, -4, 4, -4, 4, 0] }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      className={className}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="hsl(var(--destructive))"
          opacity="0.1"
        />
        <path
          d="M15 9l-6 6M9 9l6 6"
          stroke="hsl(var(--destructive))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  )
}

/**
 * Loading spinner component
 * Lightweight CSS-based spinner (not Framer Motion)
 */
export function LoadingSpinner({
  size = 16,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn('animate-spin', className)}
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        strokeOpacity="0.2"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}
