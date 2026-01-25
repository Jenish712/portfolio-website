import "next-auth";

/**
 * Extend NextAuth type definitions to include user id
 *
 * This makes TypeScript aware that session.user.id exists
 * and is available in components/API routes that use useSession() or getServerSession()
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
  }
}
