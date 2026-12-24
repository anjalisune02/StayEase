import { Response, NextFunction } from 'express';
import { paymentService } from '../services/payment.service';
import { AuthRequest } from '../types';

export class PaymentController {
  async createOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { bookingId } = req.body;
      const order = await paymentService.createOrder(bookingId, req.user!.id);
      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyPayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await paymentService.verifyPayment(req.body, req.user!.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const paymentController = new PaymentController();
