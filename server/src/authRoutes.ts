import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router: Router = Router();

router.post('/login', (req, res) => {
  const { id, key } = req.body || {};
  const isProd = process.env.NODE_ENV === 'production';

  // In production, force env vars. In dev, fallback to 'admin'.
  const adminId = process.env.DEV_ADMIN_ID || (isProd ? undefined : 'admin');
  const adminKey = process.env.DEV_ADMIN_KEY || (isProd ? undefined : 'admin');
  const jwtSecret = process.env.JWT_SECRET || (isProd ? undefined : 'dev_secret');

  if (!adminId || !adminKey || id !== adminId || key !== adminKey) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!jwtSecret) {
    console.error('Missing JWT_SECRET in production');
    return res.status(500).json({ message: 'Internal Server Error' });
  }

  const token = jwt.sign({ sub: id, role: 'admin' }, jwtSecret, { expiresIn: '2h' });
  res.json({ token });
});

export default router;
