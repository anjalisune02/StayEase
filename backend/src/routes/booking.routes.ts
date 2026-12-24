import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createBookingSchema, cancelBookingSchema } from '../validators/booking.validator';

const router = Router();

router.use(authenticate);

router.post('/', validate(createBookingSchema), bookingController.createBooking);
router.get('/my-bookings', bookingController.getMyBookings);
router.get('/:id', bookingController.getBooking);
router.patch('/:id/cancel', validate(cancelBookingSchema), bookingController.cancelBooking);

export default router;
