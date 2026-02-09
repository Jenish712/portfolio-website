import { cn } from '@/lib/utils'

/**
 * Skeleton component for loading states
 * Static gray placeholder (no pulse/shimmer animation)
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('bg-muted rounded-md', className)}
      {...props}
    />
  )
}

/**
 * Convenience component for text line placeholders
 * Renders multiple skeleton lines with natural text appearance
 */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn(
            'h-4 w-full',
            i === lines - 1 && 'w-3/4' // Last line is shorter for natural text appearance
          )}
        />
      ))}
    </div>
  )
}
