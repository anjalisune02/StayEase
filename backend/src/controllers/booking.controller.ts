import { Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service';
import { AuthRequest } from '../types';

export class BookingController {
  async createBooking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.createBooking(req.user!.id, req.body);
      res.status(201).json({
        success: true,
        message: 'Booking created successfully. Please complete payment to confirm.',
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  }

  async getBooking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.getBookingById(
        req.params.id,
        req.user!.id,
        req.user!.role
      );
      res.json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyBookings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as string;
      const bookings = await bookingService.getUserBookings(req.user!.id, status);
      res.json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelBooking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const reason = req.body.reason || 'Guest requested cancellation';
      const result = await bookingService.cancelBooking(
        req.params.id,
        req.user!.id,
        req.user!.role,
        reason
      );
      res.json({
        success: true,
        message: 'Booking cancelled successfully. Refund will be processed if applicable.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOwnerBookings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const hotelId = req.query.hotelId as string;
      const bookings = await bookingService.getOwnerBookings(req.user!.id, hotelId);
      res.json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController = new BookingController();
