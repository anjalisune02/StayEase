import { prisma } from '../utils/prisma';
import { NotFoundError } from '../utils/errors';

export interface RoomAvailabilityResult {
  isAvailable: boolean;
  totalRooms: number;
  bookedRooms: number;
  availableRooms: number;
}

export class AvailabilityService {
  /**
   * Checks whether the specified room is available for the given date range.
   * Two date ranges [A_start, A_end] and [B_start, B_end] overlap if:
   * A_start < B_end AND A_end > B_start
   */
  async checkRoomAvailability(
    roomId: string,
    checkIn: Date,
    checkOut: Date,
    roomsRequested: number = 1
  ): Promise<RoomAvailabilityResult> {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundError('Room not found');
    }

    // Exclude expired pending bookings older than 15 minutes
    const expirationThreshold = new Date(Date.now() - 15 * 60 * 1000);

    const overlappingBookings = await prisma.booking.findMany({
      where: {
        roomId,
        checkIn: { lt: checkOut },
        checkOut: { gt: checkIn },
        OR: [
          { status: 'CONFIRMED' },
          {
            status: 'PENDING',
            createdAt: { gte: expirationThreshold },
          },
        ],
      },
      select: {
        roomsBooked: true,
      },
    });

    const bookedRooms = overlappingBookings.reduce((sum, b) => sum + b.roomsBooked, 0);
    const availableRooms = Math.max(0, room.totalRooms - bookedRooms);
    const isAvailable = availableRooms >= roomsRequested && room.isActive;

    return {
      isAvailable,
      totalRooms: room.totalRooms,
      bookedRooms,
      availableRooms,
    };
  }

  /**
   * Checks availability for all rooms of a hotel for the specified date range.
   */
  async getHotelRoomsAvailability(hotelId: string, checkIn: Date, checkOut: Date) {
    const rooms = await prisma.room.findMany({
      where: { hotelId, isActive: true },
      include: { images: true },
    });

    const results = await Promise.all(
      rooms.map(async (room) => {
        const avail = await this.checkRoomAvailability(room.id, checkIn, checkOut, 1);
        return {
          ...room,
          availability: avail,
        };
      })
    );

    return results;
  }
}

export const availabilityService = new AvailabilityService();
