import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { verifyPaymentSchema } from '../validators/booking.validator';

const router = Router();

router.use(authenticate);

router.post('/create-order', paymentController.createOrder);
router.post('/verify', validate(verifyPaymentSchema), paymentController.verifyPayment);

export default router;
