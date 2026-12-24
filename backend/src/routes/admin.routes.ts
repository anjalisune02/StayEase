import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/analytics', analyticsController.getAdminAnalytics);
router.get('/users', analyticsController.listUsers);
router.patch('/users/:id/suspend', analyticsController.setUserSuspension);
router.get('/hotels', analyticsController.listAdminHotels);
router.patch('/hotels/:id/approve', analyticsController.setHotelApproval);

export default router;
