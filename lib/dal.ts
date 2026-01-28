/**
 * Data Access Layer (DAL)
 *
 * CRITICAL SECURITY: CVE-2025-29927 Mitigation
 *
 * NextAuth middleware can be bypassed via static file paths, edge function
 * rewrites, and other attack vectors. NEVER rely solely on middleware for
 * authorization.
 *
 * This DAL provides the ACTUAL security boundary:
 * - All protected data access functions call verifySession() FIRST
 * - verifySession() redirects unauthenticated users
 * - Authorization checks happen at data layer (defense-in-depth)
 *
 * Architecture:
 * 1. Middleware: First-line defense (performance benefit, blocks early)
 * 2. DAL: Actual security boundary (this file)
 *
 * Pattern:
 * - Protected functions: Must call verifySession() before accessing data
 * - Public functions: No auth required (e.g., getPublishedProjects)
 */

import "server-only";
import { cache } from "react";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * Get current user session (cached for request)
 *
 * Returns session or null if not authenticated.
 * Use verifySession() if you need to enforce authentication.
 */
export const getCurrentUser = cache(async () => {
  const session = await getServerSession(authOptions);
  return session?.user ?? null;
});

/**
 * Verify session exists and redirect if not authenticated
 *
 * CRITICAL: All protected data access functions MUST call this first.
 *
 * @returns Authenticated user object
 * @throws Redirects to /login if not authenticated
 */
export const verifySession = cache(async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
});

// ============================================================================
// PROTECTED DATA ACCESS (Admin Only)
// ============================================================================
// All functions below call verifySession() to enforce authorization

/**
 * Get admin dashboard statistics
 *
 * Protected: Requires authentication
 */
export async function getAdminStats() {
  // Verify authentication BEFORE accessing data
  const user = await verifySession();

  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    featuredProjects,
    totalSkills,
    totalExperiences,
    deletedProjects,
    deletedExperiences,
    deletedSkills,
  ] = await Promise.all([
    prisma.project.count({ where: { deletedAt: null } }),
    prisma.project.count({ where: { status: "published", deletedAt: null } }),
    prisma.project.count({ where: { status: "draft", deletedAt: null } }),
    prisma.project.count({ where: { featured: true, status: "published", deletedAt: null } }),
    prisma.skill.count({ where: { deletedAt: null } }),
    prisma.experience.count({ where: { deletedAt: null } }),
    prisma.project.count({ where: { deletedAt: { not: null } } }),
    prisma.experience.count({ where: { deletedAt: { not: null } } }),
    prisma.skill.count({ where: { deletedAt: { not: null } } }),
  ]);

  return {
    user: {
      email: user.email ?? '',
      name: user.name ?? null,
    },
    projects: {
      total: totalProjects,
      published: publishedProjects,
      draft: draftProjects,
      featured: featuredProjects,
    },
    skills: totalSkills,
    experiences: totalExperiences,
    deleted: {
      projects: deletedProjects,
      experiences: deletedExperiences,
      skills: deletedSkills,
      total: deletedProjects + deletedExperiences + deletedSkills,
    },
  };
}

/**
 * Get recent activity across all content types
 *
 * Protected: Requires authentication
 */
export async function getRecentActivity(limit: number = 10) {
  await verifySession();

  // Get recently updated items from each content type
  const [recentProjects, recentExperiences, recentSkills] = await Promise.all([
    prisma.project.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        status: true,
        updatedAt: true,
      },
    }),
    prisma.experience.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        role: true,
        org: true,
        updatedAt: true,
      },
    }),
    prisma.skill.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        group: true,
        updatedAt: true,
      },
    }),
  ]);

  // Combine and sort by updatedAt
  const activities = [
    ...recentProjects.map(p => ({
      type: 'project' as const,
      id: p.id,
      title: p.title,
      subtitle: p.status,
      updatedAt: p.updatedAt,
      href: `/admin/projects/${p.id}/edit`,
    })),
    ...recentExperiences.map(e => ({
      type: 'experience' as const,
      id: e.id,
      title: e.role,
      subtitle: e.org,
      updatedAt: e.updatedAt,
      href: `/admin/experience/${e.id}/edit`,
    })),
    ...recentSkills.map(s => ({
      type: 'skill' as const,
      id: s.id,
      title: s.group,
      subtitle: 'Skill group',
      updatedAt: s.updatedAt,
      href: '/admin/skills',
    })),
  ]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, limit);

  return activities;
}

/**
 * Get all projects for admin (including drafts)
 *
 * Protected: Requires authentication
 */
export async function getProjectsForAdmin() {
  await verifySession();

  return prisma.project.findMany({
    where: { deletedAt: null },
    orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    include: {
      links: { orderBy: { order: "asc" } },
      metrics: { orderBy: { order: "asc" } },
      gallery: { orderBy: { order: "asc" } },
    },
  });
}

/**
 * Get single project by ID for admin (including drafts)
 *
 * Protected: Requires authentication
 */
export async function getProjectByIdForAdmin(id: string) {
  await verifySession();

  return prisma.project.findFirst({
    where: { id, deletedAt: null },
    include: {
      links: { orderBy: { order: "asc" } },
      metrics: { orderBy: { order: "asc" } },
      gallery: { orderBy: { order: "asc" } },
      sections: {
        orderBy: { order: "asc" },
        include: {
          snippets: { orderBy: { order: "asc" } },
        },
      },
    },
  });
}

/**
 * Get single project for admin (including drafts)
 *
 * Protected: Requires authentication
 */
export async function getProjectBySlugForAdmin(slug: string) {
  await verifySession();

  return prisma.project.findFirst({
    where: { slug, deletedAt: null },
    include: {
      links: { orderBy: { order: "asc" } },
      metrics: { orderBy: { order: "asc" } },
      gallery: { orderBy: { order: "asc" } },
      sections: {
        orderBy: { order: "asc" },
        include: {
          snippets: { orderBy: { order: "asc" } },
        },
      },
    },
  });
}

/**
 * Get About section for admin editing
 *
 * Protected: Requires authentication
 */
export async function getAboutForAdmin() {
  await verifySession();

  return prisma.about.findFirst();
}

/**
 * Get About by ID for admin editing
 *
 * Protected: Requires authentication
 */
export async function getAboutByIdForAdmin(id: string) {
  await verifySession();

  return prisma.about.findUnique({
    where: { id },
  });
}

/**
 * Get all skills for admin editing
 *
 * Protected: Requires authentication
 */
export async function getSkillsForAdmin() {
  await verifySession();

  return prisma.skill.findMany({
    where: { deletedAt: null },
    orderBy: { order: "asc" },
  });
}

/**
 * Get single skill by ID for admin editing
 *
 * Protected: Requires authentication
 */
export async function getSkillByIdForAdmin(id: string) {
  await verifySession();

  return prisma.skill.findFirst({
    where: { id, deletedAt: null },
  });
}

/**
 * Get single experience by ID for admin editing
 *
 * Protected: Requires authentication
 */
export async function getExperienceByIdForAdmin(id: string) {
  await verifySession();

  return prisma.experience.findFirst({
    where: { id, deletedAt: null },
  });
}

/**
 * Get all experiences for admin editing
 *
 * Protected: Requires authentication
 */
export async function getExperiencesForAdmin() {
  await verifySession();

  return prisma.experience.findMany({
    orderBy: { order: "asc" },
  });
}

/**
 * Get all social links for admin editing
 *
 * Protected: Requires authentication
 */
export async function getSocialsForAdmin() {
  await verifySession();

  return prisma.social.findMany({
    orderBy: { order: "asc" },
  });
}

// ============================================================================
// PUBLIC DATA ACCESS (No Authentication Required)
// ============================================================================
// These functions return only published/public data

/**
 * Get published projects for public display
 *
 * Public: No authentication required
 */
export async function getPublishedProjects() {
  return prisma.project.findMany({
    where: { status: "published", deletedAt: null },
    orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    include: {
      links: { orderBy: { order: "asc" } },
      metrics: { orderBy: { order: "asc" } },
      gallery: { orderBy: { order: "asc" } },
    },
  });
}

/**
 * Get published featured projects for homepage
 *
 * Public: No authentication required
 */
export async function getFeaturedProjects() {
  return prisma.project.findMany({
    where: {
      status: "published",
      featured: true,
      deletedAt: null,
    },
    orderBy: { updatedAt: "desc" },
    include: {
      links: { orderBy: { order: "asc" } },
      metrics: { orderBy: { order: "asc" } },
      gallery: { orderBy: { order: "asc" } },
    },
  });
}

/**
 * Get published project by slug for public view
 *
 * Public: No authentication required
 */
export async function getPublishedProjectBySlug(slug: string) {
  return prisma.project.findFirst({
    where: {
      slug,
      status: "published",
      deletedAt: null,
    },
    include: {
      links: { orderBy: { order: "asc" } },
      metrics: { orderBy: { order: "asc" } },
      gallery: { orderBy: { order: "asc" } },
      sections: {
        orderBy: { order: "asc" },
        include: {
          snippets: { orderBy: { order: "asc" } },
        },
      },
    },
  });
}

/**
 * Get About section for public display
 *
 * Public: No authentication required
 */
export async function getAbout() {
  return prisma.about.findFirst();
}

/**
 * Get skills for public display
 *
 * Public: No authentication required
 */
export async function getSkills() {
  return prisma.skill.findMany({
    where: { deletedAt: null },
    orderBy: { order: "asc" },
  });
}

/**
 * Get experiences for public display
 *
 * Public: No authentication required
 */
export async function getExperiences() {
  return prisma.experience.findMany({
    orderBy: { order: "asc" },
  });
}

/**
 * Get social links for public display
 *
 * Public: No authentication required
 */
export async function getSocials() {
  return prisma.social.findMany({
    orderBy: { order: "asc" },
  });
}
