import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router: Router = Router();

router.post('/login', (req, res) => {
  const { id, key } = req.body || {};
  const adminId = process.env.DEV_ADMIN_ID;
  const adminKey = process.env.DEV_ADMIN_KEY;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminId || !adminKey || !jwtSecret) {
    console.error('Auth configuration missing (DEV_ADMIN_ID, DEV_ADMIN_KEY, or JWT_SECRET)');
    return res.status(500).json({ message: 'Auth configuration missing' });
  }

  if (id !== adminId || key !== adminKey) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ sub: id, role: 'admin' }, jwtSecret, { expiresIn: '2h' });
  res.json({ token });
});

export default router;
