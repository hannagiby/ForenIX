import { Router } from 'express';
import {
  createUser,
  getDashboardOverview,
  getNotifications,
  listUsers,
  readAllNotifications,
  readNotification,
  updateUser,
} from '../controllers/itOfficerController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { ROLE_POLICE_IT_OFFICER } from '../services/authService.js';

const router = Router();

router.use(authenticate, requireRole(ROLE_POLICE_IT_OFFICER));
router.get('/dashboard', getDashboardOverview);
router.get('/users', listUsers);
router.post('/users', createUser);
router.patch('/users/:id', updateUser);
router.get('/notifications', getNotifications);
router.patch('/notifications/read-all', readAllNotifications);
router.patch('/notifications/:id/read', readNotification);

export default router;
