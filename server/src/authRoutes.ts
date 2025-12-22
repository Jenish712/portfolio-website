import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';

const router: Router = Router();

// Rate limiter for login: 5 attempts per 15 minutes
const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 5, // Limit each IP to 5 login requests per window
	message: { message: 'Too many login attempts, please try again later' },
	standardHeaders: true,
	legacyHeaders: false,
});

router.post('/login', loginLimiter, (req, res) => {
  const { id, key } = req.body || {};
  const adminId = process.env.DEV_ADMIN_ID || 'admin';
  const adminKey = process.env.DEV_ADMIN_KEY || 'admin';
  if (id !== adminId || key !== adminKey) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ sub: id, role: 'admin' }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '2h' });
  res.json({ token });
});

export default router;
