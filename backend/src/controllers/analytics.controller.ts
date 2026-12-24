import { Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';
import { AuthRequest } from '../types';

export class AnalyticsController {
  async getOwnerAnalytics(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getOwnerAnalytics(req.user!.id);
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAdminAnalytics(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getAdminAnalytics();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async setHotelApproval(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { isApproved } = req.body;
      const hotel = await analyticsService.setHotelApprovalStatus(req.params.id, Boolean(isApproved));
      res.json({
        success: true,
        message: `Hotel ${isApproved ? 'approved' : 'rejected'} successfully`,
        data: hotel,
      });
    } catch (error) {
      next(error);
    }
  }

  async setUserSuspension(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { isSuspended } = req.body;
      const user = await analyticsService.setUserSuspension(req.params.id, Boolean(isSuspended));
      res.json({
        success: true,
        message: `User ${isSuspended ? 'suspended' : 'activated'} successfully`,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  async listUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const search = req.query.search as string;
      const result = await analyticsService.listUsers(page, limit, search);
      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async listAdminHotels(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const isApproved = req.query.isApproved !== undefined ? req.query.isApproved === 'true' : undefined;
      const result = await analyticsService.listAdminHotels(page, limit, isApproved);
      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();
