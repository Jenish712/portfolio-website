import { ThemeToggle } from '@/components/theme-toggle'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <header className="flex justify-between items-center mb-12">
          <h1 className="text-2xl font-bold text-foreground">Portfolio</h1>
          <ThemeToggle />
        </header>
        <div className="text-center">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Coming Soon
          </h2>
          <p className="text-muted-foreground">
            Portfolio website under construction
          </p>
        </div>
      </div>
    </main>
  );
}
