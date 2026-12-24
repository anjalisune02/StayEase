import { Response, NextFunction } from 'express';
import { wishlistService } from '../services/wishlist.service';
import { AuthRequest } from '../types';

export class WishlistController {
  async toggleWishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { hotelId } = req.body;
      const result = await wishlistService.toggleWishlist(req.user!.id, hotelId);
      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyWishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const wishlist = await wishlistService.getUserWishlist(req.user!.id);
      res.json({
        success: true,
        data: wishlist,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const wishlistController = new WishlistController();
