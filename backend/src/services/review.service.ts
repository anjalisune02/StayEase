import { prisma } from '../utils/prisma';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import { stayEaseScoreService } from './stayeaseScore.service';
import { notificationService } from './notification.service';
import { logger } from '../utils/logger';

export interface CreateReviewData {
  bookingId: string;
  rating: number;
  cleanliness?: number;
  comfort?: number;
  location?: number;
  service?: number;
  value?: number;
  comment: string;
}

export class ReviewService {
  /**
   * Leaves a verified review for a hotel.
   * Strict enforcement: User MUST have a completed stay booking for this hotel!
   */
  async createReview(userId: string, data: CreateReviewData) {
    // 1. Verify booking existence
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: {
        hotel: true,
        review: true,
      },
    });

    if (!booking) {
      throw new NotFoundError('Booking was not found');
    }

    // 2. Ownership check
    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only review bookings made from your own account');
    }

    // 3. Completed stay enforcement (prevent fake reviews)
    const isCompleted =
      booking.status === 'COMPLETED' ||
      (booking.status === 'CONFIRMED' && new Date(booking.checkOut) <= new Date());

    if (!isCompleted) {
      throw new BadRequestError(
        'Reviews can only be submitted after your stay has been completed'
      );
    }

    // 4. Duplicate review prevention
    if (booking.review) {
      throw new BadRequestError('You have already submitted a review for this booking');
    }

    // 5. Create Review
    const review = await prisma.review.create({
      data: {
        userId,
        hotelId: booking.hotelId,
        bookingId: booking.id,
        rating: data.rating,
        cleanliness: data.cleanliness ?? 5,
        comfort: data.comfort ?? 5,
        location: data.location ?? 5,
        service: data.service ?? 5,
        value: data.value ?? 5,
        comment: data.comment,
        isVerified: true,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    // 6. Recalculate Hotel Average Rating and StayEase Score
    await this.updateHotelRatingAndScore(booking.hotelId);

    // 7. Notify hotel owner
    await notificationService.sendInApp(
      booking.hotel.ownerId,
      'New Verified Review Received',
      `A verified guest gave ${data.rating} stars to ${booking.hotel.name}: "${data.comment.slice(0, 80)}..."`,
      'REVIEW_RECEIVED',
      `/owner/reviews`
    );

    return review;
  }

  /**
   * Allows hotel owner to respond to a customer review.
   */
  async replyToReview(reviewId: string, ownerId: string, replyText: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: { hotel: true },
    });

    if (!review) {
      throw new NotFoundError('Review not found');
    }

    if (review.hotel.ownerId !== ownerId) {
      throw new ForbiddenError('You cannot respond to reviews of hotels you do not own');
    }

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: {
        ownerReply: replyText,
        ownerRepliedAt: new Date(),
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    // Notify reviewer of owner's reply
    await notificationService.sendInApp(
      review.userId,
      'Hotel Responded to Your Review',
      `The manager of ${review.hotel.name} responded to your review.`,
      'REVIEW_REPLY',
      `/hotels/${review.hotel.slug}`
    );

    return updated;
  }

  /**
   * Recalculates hotel metrics and updates StayEase Score.
   */
  async updateHotelRatingAndScore(hotelId: string) {
    try {
      const reviews = await prisma.review.findMany({
        where: { hotelId },
      });

      if (reviews.length === 0) return;

      const avgRating =
        reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      const avgCleanliness =
        reviews.reduce((sum, r) => sum + r.cleanliness, 0) / reviews.length;
      const avgComfort =
        reviews.reduce((sum, r) => sum + r.comfort, 0) / reviews.length;
      const avgLocation =
        reviews.reduce((sum, r) => sum + r.location, 0) / reviews.length;
      const avgService =
        reviews.reduce((sum, r) => sum + r.service, 0) / reviews.length;
      const avgValue =
        reviews.reduce((sum, r) => sum + r.value, 0) / reviews.length;

      const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        include: {
          amenities: true,
          rooms: true,
          bookings: { select: { id: true } },
        },
      });

      if (!hotel) return;

      const minPrice =
        hotel.rooms.length > 0
          ? Math.min(...hotel.rooms.map((r) => r.pricePerNight))
          : 3000;

      const scoreResult = stayEaseScoreService.calculateScore({
        starRating: hotel.starRating,
        averageRating: avgRating,
        reviewCount: reviews.length,
        subRatings: {
          cleanliness: avgCleanliness,
          comfort: avgComfort,
          location: avgLocation,
          service: avgService,
          value: avgValue,
        },
        amenitiesCount: hotel.amenities.length,
        pricePerNight: minPrice,
        bookingCount: hotel.bookings.length,
      });

      await prisma.hotel.update({
        where: { id: hotelId },
        data: {
          stayEaseScore: scoreResult.score,
          stayEaseScoreSummary: scoreResult.summary,
        },
      });

      logger.info('Updated hotel StayEase score', {
        hotelId,
        newScore: scoreResult.score,
      });
    } catch (error) {
      logger.error('Failed to update hotel rating & score', { hotelId, error });
    }
  }

  async getHotelReviews(hotelId: string) {
    return prisma.review.findMany({
      where: { hotelId },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const reviewService = new ReviewService();
