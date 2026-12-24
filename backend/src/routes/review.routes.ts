import { Router } from 'express';
import { reviewController } from '../controllers/review.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createReviewSchema, replyReviewSchema } from '../validators/review.validator';

const router = Router();

router.get('/hotel/:hotelId', reviewController.getHotelReviews);

router.post(
  '/',
  authenticate,
  validate(createReviewSchema),
  reviewController.createReview
);

router.post(
  '/:id/reply',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  validate(replyReviewSchema),
  reviewController.replyToReview
);

export default router;
