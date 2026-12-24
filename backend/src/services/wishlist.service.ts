import { prisma } from '../utils/prisma';
import { NotFoundError } from '../utils/errors';

export class WishlistService {
  async toggleWishlist(userId: string, hotelId: string) {
    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundError('Hotel not found');
    }

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({
        where: { id: existing.id },
      });
      return { inWishlist: false, message: 'Removed from wishlist' };
    }

    await prisma.wishlist.create({
      data: {
        userId,
        hotelId,
      },
    });

    return { inWishlist: true, message: 'Added to wishlist' };
  }

  async getUserWishlist(userId: string) {
    const items = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        hotel: {
          include: {
            images: true,
            rooms: {
              where: { isActive: true },
              orderBy: { pricePerNight: 'asc' },
              take: 1,
            },
            reviews: {
              select: { rating: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((item) => {
      const hotel = item.hotel;
      const reviews = hotel.reviews;
      const avgRating =
        reviews.length > 0
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          : hotel.starRating;

      return {
        wishlistId: item.id,
        hotelId: hotel.id,
        name: hotel.name,
        slug: hotel.slug,
        city: hotel.city,
        state: hotel.state,
        starRating: hotel.starRating,
        stayEaseScore: hotel.stayEaseScore,
        stayEaseScoreSummary: hotel.stayEaseScoreSummary,
        images: hotel.images,
        startingPrice: hotel.rooms[0]?.pricePerNight || 3000,
        averageRating: Number(avgRating.toFixed(1)),
        reviewCount: reviews.length,
        createdAt: item.createdAt,
      };
    });
  }
}

export const wishlistService = new WishlistService();
