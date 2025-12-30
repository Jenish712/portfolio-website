import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router: Router = Router();

router.post('/login', (req, res) => {
  const { id, key } = req.body || {};

  if (!process.env.DEV_ADMIN_ID || !process.env.DEV_ADMIN_KEY || !process.env.JWT_SECRET) {
    console.error('Missing auth environment variables');
    return res.status(500).json({ message: 'Auth configuration error' });
  }

  const adminId = process.env.DEV_ADMIN_ID;
  const adminKey = process.env.DEV_ADMIN_KEY;
  if (id !== adminId || key !== adminKey) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ sub: id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ token });
});

export default router;
