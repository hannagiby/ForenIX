import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, logout, me, refresh } from '../controllers/authController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { VALID_ROLES } from '../services/authService.js';
import { recordRateLimitTrigger } from '../services/notificationService.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  handler: async (req, res) => {
    const forwardedFor = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : '') ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';
    await recordRateLimitTrigger({
      path: req.originalUrl,
      ipAddress: clientIp,
      email: typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : null,
    });
    res.status(429).json({
      error: 'Too many authentication attempts. Please wait a few minutes and try again.',
    });
  },
});

router.post('/login', authLimiter, login);
router.post('/refresh', authLimiter, refresh);
router.post('/logout', logout);
router.get('/me', authenticate, requireRole(...VALID_ROLES), me);

export default router;
