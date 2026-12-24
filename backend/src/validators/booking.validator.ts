import { z } from 'zod';

export const createBookingSchema = z.object({
  body: z.object({
    hotelId: z.string().uuid().or(z.string().min(1)),
    roomId: z.string().uuid().or(z.string().min(1)),
    checkIn: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'checkIn must be a valid ISO date',
    }),
    checkOut: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'checkOut must be a valid ISO date',
    }),
    roomsBooked: z.number().int().min(1).default(1),
    adults: z.number().int().min(1).default(1),
    children: z.number().int().min(0).default(0),
    guest: z.object({
      fullName: z.string().min(2, 'Guest full name is required'),
      email: z.string().email('Guest valid email is required'),
      phone: z.string().min(7, 'Guest contact number is required'),
    }),
  }),
});

export const cancelBookingSchema = z.object({
  body: z.object({
    reason: z.string().min(3, 'Cancellation reason is required'),
  }),
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    bookingId: z.string().min(1),
    razorpayOrderId: z.string().optional(),
    razorpayPaymentId: z.string().optional(),
    razorpaySignature: z.string().optional(),
    paymentMethod: z.enum(['CARD', 'UPI', 'NETBANKING', 'MOCK']).default('MOCK'),
  }),
});
