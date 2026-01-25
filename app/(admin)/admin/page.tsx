import { getAdminStats } from '@/lib/dal'

export default async function AdminDashboard() {
  const stats = await getAdminStats()

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-8">Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard title="Projects" value={stats.projects} />
        <StatCard title="Experience" value={stats.experiences} />
        <StatCard title="Skills" value={stats.skills} />
      </div>

      <div className="mt-8 p-6 bg-card rounded-lg border border-border">
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Welcome, {stats.user.name || stats.user.email}
        </h2>
        <p className="text-muted-foreground">
          This is your admin dashboard. Content management features will be added in Phase 3.
        </p>
      </div>
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="p-6 bg-card rounded-lg border border-border">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
    </div>
  )
}
