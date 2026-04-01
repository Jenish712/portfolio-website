'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface NavLinksProps {
  links: { href: string; label: string }[]
}

export function NavLinks({ links }: NavLinksProps) {
  const pathname = usePathname()

  return (
    <>
      {links.map((link) => {
        const isActive =
          pathname === link.href ||
          (link.href !== '/' && pathname.startsWith(link.href))

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'font-mono transition-colors',
              isActive
                ? 'text-primary underline underline-offset-4 decoration-primary'
                : 'text-muted-foreground hover:text-primary hover:underline hover:underline-offset-4'
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </>
  )
}
