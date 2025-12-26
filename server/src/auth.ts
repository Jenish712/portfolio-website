import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

type Role = 'viewer' | 'editor' | 'admin';

export interface AuthUser {
  sub: string;
  role: Role;
}

export function requireAuth(roles: Role[] = ['viewer']) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
    const token = header.slice(7);
    try {
      const isProduction = process.env.NODE_ENV === 'production';
      const jwtSecret = process.env.JWT_SECRET || (isProduction ? undefined : 'dev_secret');

      if (!jwtSecret) {
        console.error('Sentinel: JWT_SECRET not set in production. Cannot verify token.');
        return res.status(500).json({ message: 'Server configuration error' });
      }

      const payload = jwt.verify(token, jwtSecret) as AuthUser;
      (req as any).user = payload;
      if (!roles.includes(payload.role)) return res.status(403).json({ message: 'Forbidden' });
      next();
    } catch {
      return res.status(401).json({ message: 'Unauthorized' });
    }
  };
}
