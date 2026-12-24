import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
import { hotelController } from '../controllers/hotel.controller';
import { bookingController } from '../controllers/booking.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('OWNER', 'ADMIN'));

router.get('/analytics', analyticsController.getOwnerAnalytics);
router.get('/hotels', hotelController.getOwnerHotels);
router.get('/bookings', bookingController.getOwnerBookings);

export default router;
