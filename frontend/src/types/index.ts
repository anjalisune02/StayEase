export type UserRole = 'CUSTOMER' | 'OWNER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phoneNumber?: string;
  avatar?: string;
  createdAt?: string;
}

export interface Amenity {
  id: string;
  name: string;
  category: string;
  icon: string;
}

export interface HotelImage {
  id: string;
  url: string;
  caption?: string;
  isPrimary: boolean;
  order: number;
}

export interface RoomImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  type: 'STANDARD' | 'DELUXE' | 'SUITE' | 'EXECUTIVE' | 'FAMILY';
  description: string;
  pricePerNight: number;
  capacityAdults: number;
  capacityChildren: number;
  totalRooms: number;
  bedType: string;
  sizeSqFt: number;
  isActive: boolean;
  images?: RoomImage[];
}

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  starRating: number;
  propertyType: 'HOTEL' | 'RESORT' | 'APARTMENT' | 'VILLA' | 'BOUTIQUE';
  isApproved: boolean;
  isActive: boolean;
  stayEaseScore: number;
  stayEaseScoreSummary: string;
  ownerId: string;
  images: HotelImage[];
  rooms: Room[];
  amenities: Amenity[] | { amenity: Amenity }[];
  amenitiesList?: Amenity[];
  startingPrice: number;
  averageRating: number;
  totalReviews?: number;
  reviewCount?: number;
  subRatings?: {
    cleanliness: number;
    comfort: number;
    location: number;
    service: number;
    value: number;
  };
  reviews?: Review[];
}

export interface BookingGuest {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  isPrimary: boolean;
}

export interface Payment {
  id: string;
  bookingId: string;
  paymentMethod: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  transactionId?: string;
  gatewayOrderId?: string;
  refundId?: string;
  refundAmount?: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  userId: string;
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsBooked: number;
  adults: number;
  children: number;
  basePrice: number;
  taxAmount: number;
  serviceFee: number;
  discountAmount: number;
  totalPrice: number;
  currency: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'EXPIRED';
  cancellationReason?: string;
  cancelledAt?: string;
  createdAt: string;
  hotel: Hotel;
  room: Room;
  payment?: Payment;
  guests?: BookingGuest[];
  review?: Review;
}

export interface Review {
  id: string;
  userId: string;
  hotelId: string;
  bookingId: string;
  rating: number;
  cleanliness: number;
  comfort: number;
  location: number;
  service: number;
  value: number;
  comment: string;
  isVerified: boolean;
  ownerReply?: string;
  ownerRepliedAt?: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface WishlistItem {
  wishlistId: string;
  hotelId: string;
  name: string;
  slug: string;
  city: string;
  state: string;
  starRating: number;
  stayEaseScore: number;
  stayEaseScoreSummary: string;
  images: HotelImage[];
  startingPrice: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}
