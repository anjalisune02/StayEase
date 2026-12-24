import { prisma } from '../utils/prisma';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import { HotelSearchParams, PaginatedResult } from '../types';
import { stayEaseScoreService } from './stayeaseScore.service';
import { availabilityService } from './availability.service';

export interface CreateHotelData {
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country?: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  starRating?: number;
  propertyType?: string;
  images: { url: string; caption?: string; isPrimary?: boolean }[];
  amenityIds?: string[];
}

export interface CreateRoomData {
  name: string;
  type?: string;
  description: string;
  pricePerNight: number;
  capacityAdults?: number;
  capacityChildren?: number;
  totalRooms?: number;
  bedType?: string;
  sizeSqFt?: number;
  images?: { url: string; isPrimary?: boolean }[];
}

export class HotelService {
  private generateSlug(name: string): string {
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `${baseSlug}-${randomSuffix}`;
  }

  /**
   * Search hotels with server-side filters, sorting, and pagination.
   */
  async searchHotels(params: HotelSearchParams): Promise<PaginatedResult<any>> {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
    const skip = (page - 1) * limit;

    const where: any = {
      isApproved: true,
      isActive: true,
    };

    // City search (case-insensitive substring)
    if (params.city) {
      where.city = { contains: params.city, mode: 'insensitive' };
    }

    // Keyword search in name or description
    if (params.query) {
      where.OR = [
        { name: { contains: params.query, mode: 'insensitive' } },
        { description: { contains: params.query, mode: 'insensitive' } },
        { city: { contains: params.query, mode: 'insensitive' } },
      ];
    }

    // Star rating filter
    if (params.minRating) {
      where.starRating = { gte: Number(params.minRating) };
    }

    // Property Type
    if (params.propertyType) {
      where.propertyType = params.propertyType;
    }

    // Filter by Room attributes (price range, room type, guest capacity)
    const roomConditions: any = { isActive: true };

    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      roomConditions.pricePerNight = {};
      if (params.minPrice !== undefined) {
        roomConditions.pricePerNight.gte = Number(params.minPrice);
      }
      if (params.maxPrice !== undefined) {
        roomConditions.pricePerNight.lte = Number(params.maxPrice);
      }
    }

    if (params.roomType) {
      roomConditions.type = params.roomType;
    }

    if (params.guests) {
      roomConditions.capacityAdults = { gte: Number(params.guests) };
    }

    if (Object.keys(roomConditions).length > 1) {
      where.rooms = { some: roomConditions };
    }

    // Amenities filtering
    if (params.amenities) {
      const amenityNames = Array.isArray(params.amenities)
        ? params.amenities
        : [params.amenities];

      if (amenityNames.length > 0) {
        where.amenities = {
          some: {
            amenity: {
              name: { in: amenityNames },
            },
          },
        };
      }
    }

    // Sorting strategy
    let orderBy: any = { stayEaseScore: 'desc' }; // default: recommended / StayEase Score

    if (params.sortBy === 'rating') {
      orderBy = { starRating: 'desc' };
    } else if (params.sortBy === 'popularity') {
      orderBy = { bookings: { _count: 'desc' } };
    } else if (params.sortBy === 'price_asc') {
      orderBy = { rooms: { _min: { pricePerNight: 'asc' } } };
    } else if (params.sortBy === 'price_desc') {
      orderBy = { rooms: { _min: { pricePerNight: 'desc' } } };
    }

    // Count total matching hotels
    const total = await prisma.hotel.count({ where });

    // Query hotels
    const hotels = await prisma.hotel.findMany({
      where,
      include: {
        images: { orderBy: { order: 'asc' } },
        rooms: {
          where: { isActive: true },
          orderBy: { pricePerNight: 'asc' },
          take: 5,
        },
        amenities: {
          include: { amenity: true },
          take: 6,
        },
        reviews: {
          select: { rating: true },
        },
        _count: {
          select: { bookings: true, reviews: true },
        },
      },
      skip,
      take: limit,
      orderBy,
    });

    // Check date availability if checkIn and checkOut provided
    let results = hotels;
    if (params.checkIn && params.checkOut) {
      const checkInDate = new Date(params.checkIn);
      const checkOutDate = new Date(params.checkOut);

      results = await Promise.all(
        hotels.map(async (hotel) => {
          let hasAvailableRoom = false;
          for (const room of hotel.rooms) {
            const avail = await availabilityService.checkRoomAvailability(
              room.id,
              checkInDate,
              checkOutDate,
              params.rooms ? Number(params.rooms) : 1
            );
            if (avail.isAvailable) {
              hasAvailableRoom = true;
              break;
            }
          }
          return {
            ...hotel,
            isAvailableForDates: hasAvailableRoom,
          };
        })
      );
    }

    // Map output with formatted statistics
    const formattedData = results.map((hotel) => {
      const reviews = hotel.reviews || [];
      const avgRating =
        reviews.length > 0
          ? Number((reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length).toFixed(1))
          : hotel.starRating;

      const lowestPrice = hotel.rooms[0]?.pricePerNight || 3500;

      return {
        id: hotel.id,
        name: hotel.name,
        slug: hotel.slug,
        description: hotel.description,
        address: hotel.address,
        city: hotel.city,
        state: hotel.state,
        country: hotel.country,
        starRating: hotel.starRating,
        propertyType: hotel.propertyType,
        stayEaseScore: hotel.stayEaseScore,
        stayEaseScoreSummary: hotel.stayEaseScoreSummary,
        startingPrice: lowestPrice,
        averageRating: avgRating,
        totalReviews: hotel._count?.reviews || reviews.length,
        totalBookings: hotel._count?.bookings || 0,
        images: hotel.images,
        amenities: hotel.amenities.map((a: any) => a.amenity),
        rooms: hotel.rooms,
      };
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: formattedData,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  /**
   * Retrieves full hotel details by ID or Slug.
   */
  async getHotelDetails(identifier: string) {
    const hotel = await prisma.hotel.findFirst({
      where: {
        OR: [{ id: identifier }, { slug: identifier }],
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        rooms: {
          where: { isActive: true },
          include: { images: true },
          orderBy: { pricePerNight: 'asc' },
        },
        amenities: {
          include: { amenity: true },
        },
        reviews: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!hotel) {
      throw new NotFoundError('Hotel was not found');
    }

    const reviews = hotel.reviews;
    const reviewCount = reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
        : hotel.starRating;

    // Sub-ratings averages
    const subRatings = {
      cleanliness: reviewCount > 0 ? Number((reviews.reduce((s, r) => s + r.cleanliness, 0) / reviewCount).toFixed(1)) : 4.8,
      comfort: reviewCount > 0 ? Number((reviews.reduce((s, r) => s + r.comfort, 0) / reviewCount).toFixed(1)) : 4.7,
      location: reviewCount > 0 ? Number((reviews.reduce((s, r) => s + r.location, 0) / reviewCount).toFixed(1)) : 4.9,
      service: reviewCount > 0 ? Number((reviews.reduce((s, r) => s + r.service, 0) / reviewCount).toFixed(1)) : 4.8,
      value: reviewCount > 0 ? Number((reviews.reduce((s, r) => s + r.value, 0) / reviewCount).toFixed(1)) : 4.7,
    };

    return {
      ...hotel,
      averageRating: avgRating,
      reviewCount,
      subRatings,
      startingPrice: hotel.rooms[0]?.pricePerNight || 3500,
      amenitiesList: hotel.amenities.map((ha) => ha.amenity),
    };
  }

  /**
   * Owner: Create a new hotel.
   */
  async createHotel(ownerId: string, data: CreateHotelData) {
    const slug = this.generateSlug(data.name);

    // Initial StayEase Score calculation
    const scoreResult = stayEaseScoreService.calculateScore({
      starRating: data.starRating || 4,
      amenitiesCount: data.amenityIds?.length || 0,
      pricePerNight: 4000,
    });

    const hotel = await prisma.hotel.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        address: data.address,
        city: data.city,
        state: data.state,
        country: data.country || 'India',
        zipCode: data.zipCode,
        latitude: data.latitude,
        longitude: data.longitude,
        starRating: data.starRating || 4,
        propertyType: (data.propertyType as any) || 'HOTEL',
        ownerId,
        isApproved: false, // Requires admin approval
        isActive: true,
        stayEaseScore: scoreResult.score,
        stayEaseScoreSummary: scoreResult.summary,
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            caption: img.caption || '',
            isPrimary: img.isPrimary || idx === 0,
            order: idx,
          })),
        },
        amenities: data.amenityIds
          ? {
              create: data.amenityIds.map((amenityId) => ({
                amenityId,
              })),
            }
          : undefined,
      },
      include: {
        images: true,
        amenities: { include: { amenity: true } },
      },
    });

    return hotel;
  }

  /**
   * Owner: Update existing hotel with ownership isolation check.
   */
  async updateHotel(hotelId: string, ownerId: string, isAdmin: boolean, data: Partial<CreateHotelData>) {
    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundError('Hotel not found');
    }

    if (!isAdmin && hotel.ownerId !== ownerId) {
      throw new ForbiddenError('You do not have permission to modify another owner\'s hotel');
    }

    const updated = await prisma.hotel.update({
      where: { id: hotelId },
      data: {
        name: data.name,
        description: data.description,
        address: data.address,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        starRating: data.starRating,
        propertyType: data.propertyType as any,
      },
      include: {
        images: true,
        amenities: { include: { amenity: true } },
      },
    });

    return updated;
  }

  /**
   * Owner / Admin: Delete hotel.
   */
  async deleteHotel(hotelId: string, ownerId: string, isAdmin: boolean) {
    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundError('Hotel not found');
    }

    if (!isAdmin && hotel.ownerId !== ownerId) {
      throw new ForbiddenError('You do not have permission to delete another owner\'s hotel');
    }

    await prisma.hotel.delete({
      where: { id: hotelId },
    });

    return { success: true, message: 'Hotel deleted successfully' };
  }

  /**
   * Get all hotels owned by a specific owner.
   */
  async getOwnerHotels(ownerId: string) {
    return prisma.hotel.findMany({
      where: { ownerId },
      include: {
        images: true,
        rooms: true,
        _count: {
          select: { bookings: true, reviews: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Owner: Add room to hotel.
   */
  async addRoom(hotelId: string, ownerId: string, data: CreateRoomData) {
    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundError('Hotel not found');
    }

    if (hotel.ownerId !== ownerId) {
      throw new ForbiddenError('You can only add rooms to your own hotels');
    }

    const room = await prisma.room.create({
      data: {
        hotelId,
        name: data.name,
        type: (data.type as any) || 'DELUXE',
        description: data.description,
        pricePerNight: data.pricePerNight,
        capacityAdults: data.capacityAdults || 2,
        capacityChildren: data.capacityChildren || 1,
        totalRooms: data.totalRooms || 5,
        bedType: data.bedType || 'King Bed',
        sizeSqFt: data.sizeSqFt || 320,
        images: data.images
          ? {
              create: data.images.map((img) => ({
                url: img.url,
                isPrimary: img.isPrimary || false,
              })),
            }
          : undefined,
      },
      include: { images: true },
    });

    return room;
  }

  /**
   * Owner: Update room.
   */
  async updateRoom(roomId: string, ownerId: string, data: Partial<CreateRoomData & { isActive: boolean }>) {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { hotel: true },
    });

    if (!room) {
      throw new NotFoundError('Room not found');
    }

    if (room.hotel.ownerId !== ownerId) {
      throw new ForbiddenError('You can only modify rooms in your own hotels');
    }

    return prisma.room.update({
      where: { id: roomId },
      data: {
        name: data.name,
        type: data.type as any,
        description: data.description,
        pricePerNight: data.pricePerNight,
        capacityAdults: data.capacityAdults,
        capacityChildren: data.capacityChildren,
        totalRooms: data.totalRooms,
        bedType: data.bedType,
        sizeSqFt: data.sizeSqFt,
        isActive: data.isActive,
      },
      include: { images: true },
    });
  }

  /**
   * Owner: Delete room.
   */
  async deleteRoom(roomId: string, ownerId: string) {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { hotel: true },
    });

    if (!room) {
      throw new NotFoundError('Room not found');
    }

    if (room.hotel.ownerId !== ownerId) {
      throw new ForbiddenError('You can only delete rooms in your own hotels');
    }

    await prisma.room.delete({
      where: { id: roomId },
    });

    return { success: true, message: 'Room deleted successfully' };
  }
}

export const hotelService = new HotelService();
