import { Request } from 'express';

export type UserRole = 'CUSTOMER' | 'OWNER' | 'ADMIN';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface HotelSearchParams extends PaginationParams {
  query?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  propertyType?: string;
  amenities?: string[];
  roomType?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
}
