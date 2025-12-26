import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router: Router = Router();

router.post('/login', (req, res) => {
  const { id, key } = req.body || {};

  // Sentinel: Disable default credentials in production
  const isProduction = process.env.NODE_ENV === 'production';

  const adminId = process.env.DEV_ADMIN_ID || (isProduction ? undefined : 'admin');
  const adminKey = process.env.DEV_ADMIN_KEY || (isProduction ? undefined : 'admin');

  if (!adminId || !adminKey) {
    // If we are in production and env vars are missing, we deny access.
    // We intentionally return generic 401 to avoid leaking config state.
    if (isProduction) {
      console.warn('Sentinel: Login attempted but admin credentials are not configured in environment.');
    }
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (id !== adminId || key !== adminKey) return res.status(401).json({ message: 'Invalid credentials' });

  const jwtSecret = process.env.JWT_SECRET || (isProduction ? undefined : 'dev_secret');
  if (!jwtSecret) {
    console.error('Sentinel: JWT_SECRET not set in production. Cannot sign token.');
    return res.status(500).json({ message: 'Server configuration error' });
  }

  const token = jwt.sign({ sub: id, role: 'admin' }, jwtSecret, { expiresIn: '2h' });
  res.json({ token });
});

export default router;
