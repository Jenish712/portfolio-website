import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// This endpoint can be called by:
// 1. Vercel Cron Jobs (vercel.json cron config)
// 2. External cron service (GitHub Actions, cron-job.org, etc.)
// 3. Manual trigger for testing
//
// Security: Uses CRON_SECRET environment variable to authenticate
// Set CRON_SECRET in environment variables to a secure random string

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  // If CRON_SECRET is set, require it in Authorization header
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

    // Hard delete records older than 30 days
    const [deletedProjects, deletedExperiences, deletedSkills] = await Promise.all([
      prisma.project.deleteMany({
        where: {
          deletedAt: {
            not: null,
            lte: thirtyDaysAgo,
          },
        },
      }),
      prisma.experience.deleteMany({
        where: {
          deletedAt: {
            not: null,
            lte: thirtyDaysAgo,
          },
        },
      }),
      prisma.skill.deleteMany({
        where: {
          deletedAt: {
            not: null,
            lte: thirtyDaysAgo,
          },
        },
      }),
    ])

    const totalPurged = deletedProjects.count + deletedExperiences.count + deletedSkills.count

    console.log(`Purged ${totalPurged} records older than 30 days:`, {
      projects: deletedProjects.count,
      experiences: deletedExperiences.count,
      skills: deletedSkills.count,
    })

    return NextResponse.json({
      success: true,
      purged: {
        projects: deletedProjects.count,
        experiences: deletedExperiences.count,
        skills: deletedSkills.count,
        total: totalPurged,
      },
      cutoffDate: thirtyDaysAgo.toISOString(),
    })
  } catch (error) {
    console.error('Purge failed:', error)
    return NextResponse.json(
      { error: 'Purge operation failed' },
      { status: 500 }
    )
  }
}
