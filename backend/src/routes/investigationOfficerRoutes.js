import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('investigation_officer'));

router.get('/dashboard', (req, res) => {
  res.status(200).json({
    officer: req.auth.profile,
    module: 'investigation_officer',
    security: {
      jwtVerified: true,
      rbacEnforced: true,
      authProvider: 'Supabase Auth',
    },
    verifiedAt: new Date().toISOString(),
  });
});

export default router;
