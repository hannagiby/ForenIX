import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('forensic_expert'));

router.get('/dashboard', (req, res) => {
  res.status(200).json({
    expert: req.auth.profile,
    module: 'forensic_expert',
    security: {
      jwtVerified: true,
      rbacEnforced: true,
      authProvider: 'Supabase Auth',
    },
    verifiedAt: new Date().toISOString(),
  });
});

export default router;
