import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    bookingId: z.string().min(1, 'Booking ID is required'),
    rating: z.number().int().min(1).max(5),
    cleanliness: z.number().int().min(1).max(5).default(5),
    comfort: z.number().int().min(1).max(5).default(5),
    location: z.number().int().min(1).max(5).default(5),
    service: z.number().int().min(1).max(5).default(5),
    value: z.number().int().min(1).max(5).default(5),
    comment: z.string().min(5, 'Review comment must be at least 5 characters'),
  }),
});

export const replyReviewSchema = z.object({
  body: z.object({
    reply: z.string().min(2, 'Reply must not be empty'),
  }),
});
