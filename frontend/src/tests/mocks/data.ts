import type { AppNotification, Booking, Hotel, User, WishlistItem } from '../../types';

export const mockCustomerUser: User = {
  id: 'user-cust-1',
  email: 'customer.test@stayease-mock.local',
  name: 'Rohit Verma',
  role: 'CUSTOMER',
  phoneNumber: '+91 98765 43210',
};

export const mockOwnerUser: User = {
  id: 'user-owner-1',
  email: 'owner.test@stayease-mock.local',
  name: 'Rajesh Singhania',
  role: 'OWNER',
  phoneNumber: '+91 98111 22334',
};

export const mockAdminUser: User = {
  id: 'user-admin-1',
  email: 'admin.test@stayease-mock.local',
  name: 'Aditi Sharma',
  role: 'ADMIN',
};

export const mockHotels: Hotel[] = [
  {
    id: 'hotel-1',
    name: 'The Emerald Courtyard Pune',
    slug: 'emerald-courtyard-pune',
    description: 'Serene boutique luxury retreat in Koregaon Park with lush courtyard dining.',
    address: 'Lane 7, Koregaon Park',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    zipCode: '411001',
    starRating: 5,
    propertyType: 'BOUTIQUE',
    isApproved: true,
    isActive: true,
    stayEaseScore: 94,
    stayEaseScoreSummary: 'Exceptional hygiene, tranquil location, and high guest satisfaction.',
    ownerId: mockOwnerUser.id,
    images: [
      {
        id: 'img-1',
        url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
        isPrimary: true,
        order: 0,
      },
    ],
    rooms: [
      {
        id: 'room-1',
        hotelId: 'hotel-1',
        name: 'Deluxe Garden Room',
        type: 'DELUXE',
        description: 'Spacious king-bed suite overlooking the courtyard garden.',
        pricePerNight: 4500,
        capacityAdults: 2,
        capacityChildren: 1,
        totalRooms: 6,
        bedType: 'King Bed',
        sizeSqFt: 360,
        isActive: true,
      },
      {
        id: 'room-2',
        hotelId: 'hotel-1',
        name: 'Royal Heritage Suite',
        type: 'SUITE',
        description: 'Private balcony suite with lounge seating and breakfast included.',
        pricePerNight: 7500,
        capacityAdults: 3,
        capacityChildren: 2,
        totalRooms: 3,
        bedType: 'Super King Bed',
        sizeSqFt: 580,
        isActive: true,
      },
    ],
    amenities: [
      { id: 'am-1', name: 'Free High-Speed Wi-Fi', category: 'TECH', icon: 'wifi' },
      { id: 'am-2', name: 'Swimming Pool', category: 'LEISURE', icon: 'waves' },
    ],
    startingPrice: 4500,
    averageRating: 4.8,
    totalReviews: 24,
    reviewCount: 24,
    subRatings: {
      cleanliness: 4.9,
      comfort: 4.8,
      location: 4.9,
      service: 4.8,
      value: 4.7,
    },
    reviews: [
      {
        id: 'rev-1',
        userId: mockCustomerUser.id,
        hotelId: 'hotel-1',
        bookingId: 'booking-past-1',
        rating: 5,
        cleanliness: 5,
        comfort: 5,
        location: 5,
        service: 5,
        value: 5,
        comment: 'Spotless rooms and wonderful hospitality.',
        isVerified: true,
        createdAt: '2026-10-01T10:00:00.000Z',
        user: { id: mockCustomerUser.id, name: mockCustomerUser.name },
      },
    ],
  },
  {
    id: 'hotel-2',
    name: 'Azure Sands Resort Goa',
    slug: 'azure-sands-resort-goa',
    description: 'Beachfront resort with infinity pool and sunset cabanas.',
    address: 'Calangute Beach Road',
    city: 'Goa',
    state: 'Goa',
    country: 'India',
    zipCode: '403516',
    starRating: 4,
    propertyType: 'RESORT',
    isApproved: true,
    isActive: true,
    stayEaseScore: 89,
    stayEaseScoreSummary: 'Vibrant coastal resort with direct beach access.',
    ownerId: mockOwnerUser.id,
    images: [
      {
        id: 'img-2',
        url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
        isPrimary: true,
        order: 0,
      },
    ],
    rooms: [
      {
        id: 'room-3',
        hotelId: 'hotel-2',
        name: 'Ocean Breeze Room',
        type: 'DELUXE',
        description: 'Sea-facing balcony room steps away from the shore.',
        pricePerNight: 6200,
        capacityAdults: 2,
        capacityChildren: 1,
        totalRooms: 8,
        bedType: 'Queen Bed',
        sizeSqFt: 340,
        isActive: true,
      },
    ],
    amenities: [
      { id: 'am-2', name: 'Swimming Pool', category: 'LEISURE', icon: 'waves' },
    ],
    startingPrice: 6200,
    averageRating: 4.6,
    totalReviews: 18,
    reviewCount: 18,
  },
];

export const mockBookings: Booking[] = [
  {
    id: 'booking-1',
    bookingNumber: 'SE-202612-A1B2C3',
    userId: mockCustomerUser.id,
    hotelId: 'hotel-1',
    roomId: 'room-1',
    checkIn: '2027-02-10T00:00:00.000Z',
    checkOut: '2027-02-12T00:00:00.000Z',
    nights: 2,
    roomsBooked: 1,
    adults: 2,
    children: 0,
    basePrice: 9000,
    taxAmount: 1080,
    serviceFee: 450,
    discountAmount: 0,
    totalPrice: 10530,
    currency: 'INR',
    status: 'CONFIRMED',
    createdAt: '2026-12-20T12:00:00.000Z',
    hotel: mockHotels[0],
    room: mockHotels[0].rooms[0],
    guests: [
      {
        id: 'guest-1',
        fullName: 'Rohit Verma',
        email: mockCustomerUser.email,
        phone: '+91 98765 43210',
        isPrimary: true,
      },
    ],
  },
];

export const mockWishlist: WishlistItem[] = [
  {
    wishlistId: 'wish-1',
    hotelId: 'hotel-2',
    name: 'Azure Sands Resort Goa',
    slug: 'azure-sands-resort-goa',
    city: 'Goa',
    state: 'Goa',
    starRating: 4,
    stayEaseScore: 89,
    stayEaseScoreSummary: 'Vibrant coastal resort with direct beach access.',
    images: mockHotels[1].images,
    startingPrice: 6200,
    averageRating: 4.6,
    reviewCount: 18,
    createdAt: '2026-12-18T10:00:00.000Z',
  },
];

export const mockNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Booking Confirmed!',
    message: 'Your stay at The Emerald Courtyard Pune is confirmed.',
    type: 'BOOKING_CONFIRMED',
    isRead: false,
    createdAt: '2026-12-20T12:05:00.000Z',
  },
];

export const mockOwnerAnalytics = {
  kpi: {
    totalRevenue: 125000,
    totalBookings: 12,
    occupancyRate: '82%',
    averageRating: 4.8,
    totalHotels: 2,
    totalRooms: 17,
  },
  charts: {
    revenueOverTime: [
      { month: 'Sep', revenue: 55000, bookings: 5 },
      { month: 'Oct', revenue: 70000, bookings: 7 },
    ],
    roomTypeDistribution: [
      { name: 'DELUXE', value: 8 },
      { name: 'SUITE', value: 4 },
    ],
  },
};
