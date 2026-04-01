import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * NextAuth.js API route handler
 *
 * Handles all NextAuth routes:
 * - /api/auth/signin
 * - /api/auth/signout
 * - /api/auth/session
 * - /api/auth/csrf
 * - /api/auth/callback/:provider
 * - etc.
 */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
