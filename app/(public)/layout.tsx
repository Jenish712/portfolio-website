import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { SkipLink } from '@/components/skip-link'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <SkipLink />
      <Navigation />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}
