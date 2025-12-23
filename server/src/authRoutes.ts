import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import crypto from 'node:crypto';

const router: Router = Router();

// Rate limit: 5 attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { message: 'Too many login attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, (req, res) => {
  const { id, key } = req.body || {};
  const adminId = process.env.DEV_ADMIN_ID || 'admin';
  const adminKey = process.env.DEV_ADMIN_KEY || 'admin';

  // Safe compare to prevent timing attacks
  const safeCompare = (a: string, b: string) => {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    return (
      bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
    );
  };

  if (
    !id ||
    !key ||
    !safeCompare(String(id), adminId) ||
    !safeCompare(String(key), adminKey)
  ) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { sub: id, role: 'admin' },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '2h' },
  );
  res.json({ token });
});

export default router;
