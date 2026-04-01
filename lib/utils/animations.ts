/**
 * Animation constants and variants for consistent motion across the app
 * All durations are in seconds for Framer Motion compatibility
 */

// Animation durations (in seconds)
export const ANIMATION_DURATION = {
  fast: 0.2,
  normal: 0.25,
  slow: 0.3,
} as const

// Easing functions
export const EASING = {
  default: [0.4, 0, 0.2, 1] as const, // cubic-bezier matching theme transitions
  easeInOut: 'easeInOut',
  easeOut: 'easeOut',
} as const

// Scroll velocity threshold for skipping animations (pixels per second)
export const FAST_SCROLL_THRESHOLD = 1000

// Common animation variants for Framer Motion
export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
} as const

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
} as const

export const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
} as const
