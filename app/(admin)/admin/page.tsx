import Link from 'next/link'
import { getAdminStats, getRecentActivity } from '@/lib/dal'
import {
  FileText,
  Briefcase,
  Code,
  Plus,
  Eye,
  FileEdit,
  Star,
  Trash2,
  Clock
} from 'lucide-react'

export default async function AdminDashboard() {
  const [stats, recentActivity] = await Promise.all([
    getAdminStats(),
    getRecentActivity(8)
  ])

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {stats.user.name || stats.user.email}
        </p>
      </div>

      {/* Content Stats */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <StatCard
          title="Projects"
          icon={<FileText className="w-5 h-5" />}
          stats={[
            { label: 'Total', value: stats.projects.total },
            { label: 'Published', value: stats.projects.published, color: 'text-green-600' },
            { label: 'Draft', value: stats.projects.draft, color: 'text-yellow-600' },
            { label: 'Featured', value: stats.projects.featured, color: 'text-blue-600' },
          ]}
        />
        <StatCard
          title="Experience"
          icon={<Briefcase className="w-5 h-5" />}
          stats={[
            { label: 'Total', value: stats.experiences },
          ]}
        />
        <StatCard
          title="Skills"
          icon={<Code className="w-5 h-5" />}
          stats={[
            { label: 'Total', value: stats.skills },
          ]}
        />
      </div>

      {/* Soft Deleted Stats */}
      {stats.deleted.total > 0 && (
        <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <div className="flex items-start gap-3">
            <Trash2 className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                Soft-Deleted Content
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-300 mb-2">
                {stats.deleted.total} item{stats.deleted.total !== 1 ? 's' : ''} awaiting permanent deletion after 30 days
              </p>
              <div className="flex gap-4 text-sm text-amber-600 dark:text-amber-400">
                {stats.deleted.projects > 0 && <span>Projects: {stats.deleted.projects}</span>}
                {stats.deleted.experiences > 0 && <span>Experience: {stats.deleted.experiences}</span>}
                {stats.deleted.skills > 0 && <span>Skills: {stats.deleted.skills}</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <div className="p-6 bg-card rounded-lg border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Quick Actions
          </h2>
          <div className="space-y-2">
            <QuickActionLink
              href="/admin/projects/new"
              icon={<FileText className="w-4 h-4" />}
              label="Create New Project"
            />
            <QuickActionLink
              href="/admin/experience/new"
              icon={<Briefcase className="w-4 h-4" />}
              label="Add Experience"
            />
            <QuickActionLink
              href="/admin/skills"
              icon={<Code className="w-4 h-4" />}
              label="Manage Skills"
            />
            <QuickActionLink
              href="/admin/about"
              icon={<FileEdit className="w-4 h-4" />}
              label="Edit About Section"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="p-6 bg-card rounded-lg border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <ActivityItem key={`${activity.type}-${activity.id}`} activity={activity} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface StatCardProps {
  title: string
  icon: React.ReactNode
  stats: Array<{
    label: string
    value: number
    color?: string
  }>
}

function StatCard({ title, icon, stats }: StatCardProps) {
  return (
    <div className="p-6 bg-card rounded-lg border border-border">
      <div className="flex items-center gap-2 mb-4">
        <div className="text-muted-foreground">{icon}</div>
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      </div>
      <div className="space-y-2">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{stat.label}</span>
            <span className={`text-lg font-bold ${stat.color || 'text-foreground'}`}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

interface QuickActionLinkProps {
  href: string
  icon: React.ReactNode
  label: string
}

function QuickActionLink({ href, icon, label }: QuickActionLinkProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-3 rounded-md hover:bg-accent transition-colors group"
    >
      <div className="text-muted-foreground group-hover:text-foreground transition-colors">
        {icon}
      </div>
      <span className="text-sm font-medium text-foreground">{label}</span>
    </Link>
  )
}

interface Activity {
  type: 'project' | 'experience' | 'skill'
  id: string | number
  title: string
  subtitle: string
  updatedAt: Date
  href: string
}

function ActivityItem({ activity }: { activity: Activity }) {
  const getIcon = () => {
    switch (activity.type) {
      case 'project':
        return <FileText className="w-4 h-4" />
      case 'experience':
        return <Briefcase className="w-4 h-4" />
      case 'skill':
        return <Code className="w-4 h-4" />
    }
  }

  const getTypeLabel = () => {
    switch (activity.type) {
      case 'project':
        return 'Project'
      case 'experience':
        return 'Experience'
      case 'skill':
        return 'Skill'
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor(diff / (1000 * 60))

    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return 'Just now'
  }

  return (
    <Link
      href={activity.href}
      className="flex items-start gap-3 p-3 rounded-md hover:bg-accent transition-colors group"
    >
      <div className="text-muted-foreground group-hover:text-foreground transition-colors mt-0.5">
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {activity.title}
        </p>
        <p className="text-xs text-muted-foreground">
          {getTypeLabel()} • {activity.subtitle}
        </p>
      </div>
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(activity.updatedAt)}
      </span>
    </Link>
  )
}
