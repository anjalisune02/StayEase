import crypto from 'crypto';
import { prisma } from '../utils/prisma';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { pricingService } from './pricing.service';
import { notificationService } from './notification.service';
import { paymentService } from './payment.service';
import { logger } from '../utils/logger';

export interface CreateBookingData {
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  roomsBooked?: number;
  adults?: number;
  children?: number;
  promoCode?: string;
  guest: {
    fullName: string;
    email: string;
    phone?: string;
  };
}

export class BookingService {
  /**
   * Generates a readable booking reference like "SE-202610-A9B2"
   */
  private generateBookingNumber(): string {
    const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `SE-${yearMonth}-${randomHex}`;
  }

  /**
   * Creates a transaction-safe booking, preventing concurrent overbooking.
   */
  async createBooking(userId: string, data: CreateBookingData) {
    const checkInDate = new Date(data.checkIn);
    const checkOutDate = new Date(data.checkOut);

    const now = new Date();
    // Normalize to beginning of today
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (checkInDate < today) {
      throw new BadRequestError('Check-in date cannot be in the past');
    }

    if (checkOutDate <= checkInDate) {
      throw new BadRequestError('Check-out date must be after check-in date');
    }

    const roomsBooked = data.roomsBooked || 1;
    const adults = data.adults || 1;
    const children = data.children || 0;

    // Use Prisma interactive transaction with concurrency control
    const booking = await prisma.$transaction(async (tx) => {
      // 1. Fetch Room and verify hotel status
      const room = await tx.room.findUnique({
        where: { id: data.roomId },
        include: { hotel: true },
      });

      if (!room) {
        throw new NotFoundError('Selected room was not found');
      }

      if (room.hotelId !== data.hotelId) {
        throw new BadRequestError('Room does not belong to the selected hotel');
      }

      if (!room.isActive) {
        throw new BadRequestError('This room is currently not available for bookings');
      }

      if (!room.hotel.isActive || !room.hotel.isApproved) {
        throw new BadRequestError('This hotel is currently not accepting reservations');
      }

      // Check room capacity
      const maxAdults = room.capacityAdults * roomsBooked;
      if (adults > maxAdults) {
        throw new BadRequestError(
          `Guest count exceeds room capacity. Maximum ${maxAdults} adults for ${roomsBooked} room(s).`
        );
      }

      // 2. Strict concurrency check within transaction:
      // Count active bookings overlapping the desired dates
      const expirationThreshold = new Date(Date.now() - 15 * 60 * 1000); // 15 mins for pending checkout

      const overlapping = await tx.booking.findMany({
        where: {
          roomId: room.id,
          checkIn: { lt: checkOutDate },
          checkOut: { gt: checkInDate },
          OR: [
            { status: 'CONFIRMED' },
            {
              status: 'PENDING',
              createdAt: { gte: expirationThreshold },
            },
          ],
        },
        select: { roomsBooked: true },
      });

      const currentlyBooked = overlapping.reduce((acc, curr) => acc + curr.roomsBooked, 0);
      const remainingRooms = room.totalRooms - currentlyBooked;

      if (remainingRooms < roomsBooked) {
        throw new ConflictError(
          `Not enough rooms available for these dates. Requested: ${roomsBooked}, Available: ${Math.max(
            0,
            remainingRooms
          )}`
        );
      }

      // 3. Compute official prices on backend (Never trust frontend price input!)
      const priceCalculation = pricingService.calculatePrice(
        room.pricePerNight,
        checkInDate,
        checkOutDate,
        roomsBooked,
        data.promoCode
      );

      // 4. Create the booking with status PENDING
      const bookingNumber = this.generateBookingNumber();

      const newBooking = await tx.booking.create({
        data: {
          bookingNumber,
          userId,
          hotelId: room.hotelId,
          roomId: room.id,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          nights: priceCalculation.nights,
          roomsBooked,
          adults,
          children,
          basePrice: priceCalculation.basePrice,
          taxAmount: priceCalculation.taxAmount,
          serviceFee: priceCalculation.serviceFee,
          discountAmount: priceCalculation.discountAmount,
          totalPrice: priceCalculation.totalPrice,
          currency: priceCalculation.currency,
          status: 'PENDING',
          guests: {
            create: {
              fullName: data.guest.fullName,
              email: data.guest.email,
              phone: data.guest.phone || '',
              isPrimary: true,
            },
          },
        },
        include: {
          hotel: {
            include: { images: true },
          },
          room: true,
          guests: true,
        },
      });

      return newBooking;
    });

    logger.info('Pending booking created', {
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      totalPrice: booking.totalPrice,
    });

    return booking;
  }

  /**
   * Retrieves a single booking with security authorization checks.
   */
  async getBookingById(bookingId: string, userId: string, role: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        hotel: {
          include: {
            images: true,
            owner: { select: { id: true, name: true, email: true } },
          },
        },
        room: {
          include: { images: true },
        },
        payment: true,
        guests: true,
        review: true,
      },
    });

    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    // Role-based security check
    if (role === 'CUSTOMER' && booking.userId !== userId) {
      throw new ForbiddenError('You are not authorized to view this booking');
    }

    if (role === 'OWNER' && booking.hotel.ownerId !== userId) {
      throw new ForbiddenError('You are not authorized to view this booking');
    }

    return booking;
  }

  /**
   * Fetches all bookings belonging to a customer.
   */
  async getUserBookings(userId: string, filterStatus?: string) {
    const whereClause: any = { userId };
    if (filterStatus) {
      if (filterStatus === 'UPCOMING') {
        whereClause.status = 'CONFIRMED';
        whereClause.checkIn = { gte: new Date() };
      } else if (filterStatus === 'PAST') {
        whereClause.OR = [
          { status: 'COMPLETED' },
          { status: 'CONFIRMED', checkOut: { lt: new Date() } },
        ];
      } else if (filterStatus === 'CANCELLED') {
        whereClause.status = 'CANCELLED';
      } else {
        whereClause.status = filterStatus;
      }
    }

    return prisma.booking.findMany({
      where: whereClause,
      include: {
        hotel: {
          include: { images: true },
        },
        room: true,
        payment: true,
        review: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Cancels an eligible booking and triggers automatic refund.
   */
  async cancelBooking(bookingId: string, userId: string, userRole: string, reason: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        hotel: true,
        payment: true,
      },
    });

    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    // Customer can only cancel their own booking. Owner can cancel bookings for their hotel. Admin can cancel any.
    if (userRole === 'CUSTOMER' && booking.userId !== userId) {
      throw new ForbiddenError('You cannot cancel another user\'s booking');
    }

    if (userRole === 'OWNER' && booking.hotel.ownerId !== userId) {
      throw new ForbiddenError('You cannot cancel bookings for another owner\'s hotel');
    }

    if (booking.status === 'CANCELLED') {
      throw new BadRequestError('Booking is already cancelled');
    }

    if (booking.status === 'COMPLETED') {
      throw new BadRequestError('Completed bookings cannot be cancelled');
    }

    // Check cancellation date eligibility
    const now = new Date();
    if (booking.checkIn <= now && userRole === 'CUSTOMER') {
      throw new BadRequestError('Bookings cannot be cancelled on or after the check-in date');
    }

    // Update booking status to CANCELLED
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
        cancellationReason: reason,
        cancelledAt: now,
      },
      include: {
        hotel: true,
        room: true,
        payment: true,
      },
    });

    // If payment was made, process refund
    if (booking.payment && booking.payment.status === 'PAID') {
      await paymentService.processRefund(booking.id, booking.totalPrice, reason);
    }

    // Notify user and owner
    await notificationService.sendInApp(
      booking.userId,
      'Booking Cancelled',
      `Booking #${booking.bookingNumber} at ${booking.hotel.name} was cancelled. Refund will be processed if applicable.`,
      'BOOKING_CANCELLED',
      `/dashboard/bookings`
    );

    await notificationService.sendInApp(
      booking.hotel.ownerId,
      'Booking Cancelled by Guest',
      `Booking #${booking.bookingNumber} at ${booking.hotel.name} was cancelled by guest. Reason: ${reason}`,
      'BOOKING_CANCELLED',
      `/owner/bookings`
    );

    return updated;
  }

  /**
   * Gets all bookings for an owner's hotel.
   */
  async getOwnerBookings(ownerId: string, hotelId?: string) {
    const whereClause: any = {
      hotel: {
        ownerId,
      },
    };

    if (hotelId) {
      whereClause.hotelId = hotelId;
    }

    return prisma.booking.findMany({
      where: whereClause,
      include: {
        hotel: true,
        room: true,
        user: { select: { id: true, name: true, email: true, phoneNumber: true } },
        payment: true,
        guests: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const bookingService = new BookingService();
