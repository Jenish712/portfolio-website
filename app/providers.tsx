'use client'

import { ThemeProvider } from 'next-themes'
import { SessionProvider } from 'next-auth/react'
import { SmoothScroll } from '@/components/animations/SmoothScroll'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange={false}
      >
        <SmoothScroll>
          {children}
        </SmoothScroll>
      </ThemeProvider>
    </SessionProvider>
  )
}
