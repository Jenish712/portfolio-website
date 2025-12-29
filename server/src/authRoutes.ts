import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const router: Router = Router();

router.post('/login', (req, res) => {
  const { id, key } = req.body || {};

  // Ensure inputs are strings
  if (typeof id !== 'string' || typeof key !== 'string') {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const adminId = process.env.DEV_ADMIN_ID;
  const adminKey = process.env.DEV_ADMIN_KEY;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminId || !adminKey || !jwtSecret) {
    console.error('Critical Security Error: Missing authentication environment variables (DEV_ADMIN_ID, DEV_ADMIN_KEY, or JWT_SECRET).');
    return res.status(500).json({ message: 'Server misconfiguration' });
  }

  // Safe comparison to prevent timing attacks
  const compareSafe = (a: string, b: string) => {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  };

  if (!compareSafe(id, adminId) || !compareSafe(key, adminKey)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ sub: id, role: 'admin' }, jwtSecret, { expiresIn: '2h' });
  res.json({ token });
});

export default router;
