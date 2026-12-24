import { z } from 'zod';

export const createHotelSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Hotel name must be at least 3 characters'),
    description: z.string().min(20, 'Description must be at least 20 characters'),
    address: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    country: z.string().optional().default('India'),
    zipCode: z.string().min(4, 'Valid zip / postal code is required'),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    starRating: z.number().int().min(1).max(5).default(4),
    propertyType: z.enum(['HOTEL', 'RESORT', 'APARTMENT', 'VILLA', 'BOUTIQUE']).default('HOTEL'),
    images: z.array(z.object({
      url: z.string().url('Valid image URL is required'),
      caption: z.string().optional(),
      isPrimary: z.boolean().optional(),
    })).min(1, 'At least one hotel image is required'),
    amenityIds: z.array(z.string()).optional(),
  }),
});

export const updateHotelSchema = z.object({
  body: z.object({
    name: z.string().min(3).optional(),
    description: z.string().min(20).optional(),
    address: z.string().min(5).optional(),
    city: z.string().min(2).optional(),
    state: z.string().min(2).optional(),
    zipCode: z.string().min(4).optional(),
    starRating: z.number().int().min(1).max(5).optional(),
    propertyType: z.enum(['HOTEL', 'RESORT', 'APARTMENT', 'VILLA', 'BOUTIQUE']).optional(),
    isActive: z.boolean().optional(),
    images: z.array(z.object({
      url: z.string().url(),
      caption: z.string().optional(),
      isPrimary: z.boolean().optional(),
    })).optional(),
    amenityIds: z.array(z.string()).optional(),
  }),
});

export const createRoomSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Room name is required'),
    type: z.enum(['STANDARD', 'DELUXE', 'SUITE', 'EXECUTIVE', 'FAMILY']).default('DELUXE'),
    description: z.string().min(10, 'Description is required'),
    pricePerNight: z.number().positive('Price per night must be positive'),
    capacityAdults: z.number().int().min(1).default(2),
    capacityChildren: z.number().int().min(0).default(1),
    totalRooms: z.number().int().min(1).default(5),
    bedType: z.string().default('King Bed'),
    sizeSqFt: z.number().int().positive().default(320),
    images: z.array(z.object({
      url: z.string().url(),
      isPrimary: z.boolean().optional(),
    })).optional(),
  }),
});

export const updateRoomSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    type: z.enum(['STANDARD', 'DELUXE', 'SUITE', 'EXECUTIVE', 'FAMILY']).optional(),
    description: z.string().min(10).optional(),
    pricePerNight: z.number().positive().optional(),
    capacityAdults: z.number().int().min(1).optional(),
    capacityChildren: z.number().int().min(0).optional(),
    totalRooms: z.number().int().min(1).optional(),
    bedType: z.string().optional(),
    sizeSqFt: z.number().int().positive().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const searchHotelsSchema = z.object({
  query: z.object({
    query: z.string().optional(),
    city: z.string().optional(),
    checkIn: z.string().optional(),
    checkOut: z.string().optional(),
    guests: z.coerce.number().int().positive().optional(),
    rooms: z.coerce.number().int().positive().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().positive().optional(),
    minRating: z.coerce.number().min(1).max(5).optional(),
    propertyType: z.string().optional(),
    amenities: z.union([z.string(), z.array(z.string())]).optional(),
    roomType: z.string().optional(),
    sortBy: z.enum(['price_asc', 'price_desc', 'rating', 'score', 'popularity', 'recommended']).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
  }),
});
