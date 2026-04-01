/**
 * NextAuth Middleware - First-Line Defense
 *
 * IMPORTANT SECURITY NOTICE:
 *
 * This middleware provides performance optimization by blocking unauthorized
 * requests early, but is NOT the actual security boundary.
 *
 * CVE-2025-29927: NextAuth middleware can be bypassed via:
 * - Static file path manipulation
 * - Edge function rewrites
 * - Other attack vectors
 *
 * NEVER rely solely on middleware for authorization.
 *
 * Security Architecture:
 * 1. Middleware (this file): First-line defense, performance benefit
 * 2. Data Access Layer (lib/dal.ts): ACTUAL security boundary
 *
 * All protected data access MUST use DAL functions that call verifySession().
 */

export { default } from "next-auth/middleware";

/**
 * Configure which routes require authentication
 *
 * Protected routes:
 * - /admin/* - Admin dashboard and management pages
 * - /api/admin/* - Admin API endpoints
 *
 * Public routes (not matched):
 * - / - Homepage
 * - /projects/* - Public project pages
 * - /api/projects/* - Public API endpoints
 * - /api/auth/* - NextAuth routes (must remain public)
 */
export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
