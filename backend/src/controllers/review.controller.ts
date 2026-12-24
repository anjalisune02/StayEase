import { Request, Response, NextFunction } from 'express';
import { reviewService } from '../services/review.service';
import { AuthRequest } from '../types';

export class ReviewController {
  async createReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.createReview(req.user!.id, req.body);
      res.status(201).json({
        success: true,
        message: 'Review published successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  async replyToReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const updated = await reviewService.replyToReview(
        req.params.id,
        req.user!.id,
        req.body.reply
      );
      res.json({
        success: true,
        message: 'Response posted successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async getHotelReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await reviewService.getHotelReviews(req.params.hotelId);
      res.json({
        success: true,
        data: reviews,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
