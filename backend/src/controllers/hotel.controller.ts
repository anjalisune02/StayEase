import { Request, Response, NextFunction } from 'express';
import { hotelService } from '../services/hotel.service';
import { smartSearchService } from '../services/smartSearch.service';
import { AuthRequest } from '../types';

export class HotelController {
  async searchHotels(req: Request, res: Response, next: NextFunction) {
    try {
      const results = await hotelService.searchHotels(req.query as any);
      res.json({
        success: true,
        data: results.data,
        pagination: results.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async smartSearch(req: Request, res: Response, next: NextFunction) {
    try {
      const query = (req.query.q as string) || '';
      const parsedFilters = smartSearchService.parseQuery(query);

      // Merge natural query parameters with any existing query parameters
      const combinedParams = {
        ...req.query,
        ...parsedFilters,
      };

      const results = await hotelService.searchHotels(combinedParams as any);

      res.json({
        success: true,
        smartFilters: parsedFilters,
        data: results.data,
        pagination: results.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getHotelDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const hotel = await hotelService.getHotelDetails(req.params.id);
      res.json({
        success: true,
        data: hotel,
      });
    } catch (error) {
      next(error);
    }
  }

  async createHotel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const hotel = await hotelService.createHotel(req.user!.id, req.body);
      res.status(201).json({
        success: true,
        message: 'Hotel created successfully. Pending administrative verification.',
        data: hotel,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateHotel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const isAdmin = req.user!.role === 'ADMIN';
      const updated = await hotelService.updateHotel(
        req.params.id,
        req.user!.id,
        isAdmin,
        req.body
      );
      res.json({
        success: true,
        message: 'Hotel updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteHotel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const isAdmin = req.user!.role === 'ADMIN';
      const result = await hotelService.deleteHotel(req.params.id, req.user!.id, isAdmin);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getOwnerHotels(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const hotels = await hotelService.getOwnerHotels(req.user!.id);
      res.json({
        success: true,
        data: hotels,
      });
    } catch (error) {
      next(error);
    }
  }

  async addRoom(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const room = await hotelService.addRoom(req.params.id, req.user!.id, req.body);
      res.status(201).json({
        success: true,
        message: 'Room added successfully',
        data: room,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateRoom(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const room = await hotelService.updateRoom(req.params.roomId, req.user!.id, req.body);
      res.json({
        success: true,
        message: 'Room updated successfully',
        data: room,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteRoom(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await hotelService.deleteRoom(req.params.roomId, req.user!.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const hotelController = new HotelController();
