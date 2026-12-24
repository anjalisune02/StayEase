import { http, HttpResponse } from 'msw';
import {
  mockAdminUser,
  mockBookings,
  mockCustomerUser,
  mockHotels,
  mockNotifications,
  mockOwnerAnalytics,
  mockOwnerUser,
  mockWishlist,
} from './data';

export const handlers = [
  // Auth
  http.post('*/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };

    if (body.password === 'WrongPassword!') {
      return HttpResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const user =
      body.email === mockAdminUser.email
        ? mockAdminUser
        : body.email === mockOwnerUser.email
        ? mockOwnerUser
        : { ...mockCustomerUser, email: body.email || mockCustomerUser.email };

    const token =
      user.role === 'ADMIN'
        ? 'mock-admin-token'
        : user.role === 'OWNER'
        ? 'mock-owner-token'
        : 'mock-customer-token';

    return HttpResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        accessToken: token,
      },
    });
  }),

  http.post('*/api/auth/register', async ({ request }) => {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      role?: 'CUSTOMER' | 'OWNER';
      phoneNumber?: string;
    };

    if (body.email === 'duplicate@stayease-mock.local') {
      return HttpResponse.json(
        { success: false, message: 'An account with this email address already exists' },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        success: true,
        message: 'Account registered successfully',
        data: {
          user: {
            id: 'user-new-1',
            name: body.name || 'New User',
            email: body.email || 'new@stayease-mock.local',
            role: body.role || 'CUSTOMER',
            phoneNumber: body.phoneNumber,
          },
          accessToken: 'mock-register-access-token',
        },
      },
      { status: 201 }
    );
  }),

  http.get('*/api/auth/me', ({ request }) => {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || authHeader === 'Bearer expired-token') {
      return HttpResponse.json(
        { success: false, message: 'Authentication token is required' },
        { status: 401 }
      );
    }

    if (authHeader === 'Bearer mock-owner-token') {
      return HttpResponse.json({ success: true, data: mockOwnerUser });
    }
    if (authHeader === 'Bearer mock-admin-token') {
      return HttpResponse.json({ success: true, data: mockAdminUser });
    }

    return HttpResponse.json({
      success: true,
      data: mockCustomerUser,
    });
  }),

  http.post('*/api/auth/refresh', () => {
    return HttpResponse.json(
      { success: false, message: 'Refresh token is invalid or has expired' },
      { status: 401 }
    );
  }),

  http.post('*/api/auth/logout', () => {
    return HttpResponse.json({
      success: true,
      message: 'Logged out successfully',
    });
  }),

  http.patch('*/api/auth/profile', async ({ request }) => {
    const body = (await request.json()) as { name?: string; phoneNumber?: string; avatar?: string };
    return HttpResponse.json({
      success: true,
      data: {
        ...mockCustomerUser,
        ...body,
      },
    });
  }),

  // Hotels & Search
  http.get('*/api/hotels', ({ request }) => {
    const url = new URL(request.url);
    const city = url.searchParams.get('city');
    const propertyType = url.searchParams.get('propertyType');
    const minRating = url.searchParams.get('minRating');
    const maxPrice = url.searchParams.get('maxPrice');

    let filtered = [...mockHotels];
    if (city) {
      filtered = filtered.filter((h) => h.city.toLowerCase() === city.toLowerCase());
    }
    if (propertyType) {
      filtered = filtered.filter((h) => h.propertyType === propertyType);
    }
    if (minRating) {
      filtered = filtered.filter((h) => h.starRating >= Number(minRating));
    }
    if (maxPrice) {
      filtered = filtered.filter((h) => h.startingPrice <= Number(maxPrice));
    }

    return HttpResponse.json({
      success: true,
      data: filtered,
      pagination: {
        total: filtered.length,
        page: 1,
        limit: 9,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  }),

  http.get('*/api/hotels/smart-search', () => {
    return HttpResponse.json({
      success: true,
      smartFilters: {
        city: 'Pune',
        explanation: 'Filters derived from query: Located in Pune',
      },
      data: [mockHotels[0]],
      pagination: {
        total: 1,
        page: 1,
        limit: 9,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  }),

  http.get('*/api/hotels/:id', ({ params }) => {
    const hotel = mockHotels.find((h) => h.id === params.id || h.slug === params.id);
    if (!hotel) {
      return HttpResponse.json({ success: false, message: 'Hotel was not found' }, { status: 404 });
    }
    return HttpResponse.json({ success: true, data: hotel });
  }),

  // Bookings & Mock Payments
  http.get('*/api/bookings/my-bookings', () => {
    return HttpResponse.json({
      success: true,
      data: mockBookings,
    });
  }),

  http.post('*/api/bookings', async ({ request }) => {
    const body = (await request.json()) as {
      hotelId: string;
      roomId: string;
      checkIn: string;
      checkOut: string;
      guest: { fullName: string; email: string; phone?: string };
    };
    const hotel = mockHotels.find((h) => h.id === body.hotelId) || mockHotels[0];
    const room = hotel.rooms.find((r) => r.id === body.roomId) || hotel.rooms[0];

    return HttpResponse.json(
      {
        success: true,
        data: {
          ...mockBookings[0],
          id: 'booking-new-1',
          bookingNumber: 'SE-202612-MOCK99',
          status: 'PENDING',
          hotel,
          room,
          guests: [
            {
              id: 'guest-new-1',
              fullName: body.guest.fullName,
              email: body.guest.email,
              phone: body.guest.phone,
              isPrimary: true,
            },
          ],
        },
      },
      { status: 201 }
    );
  }),

  http.patch('*/api/bookings/:id/cancel', ({ params }) => {
    return HttpResponse.json({
      success: true,
      data: { ...mockBookings[0], id: params.id, status: 'CANCELLED' },
    });
  }),

  http.post('*/api/payments/create-order', () => {
    return HttpResponse.json({
      success: true,
      data: {
        orderId: 'order_mock_123456',
        amount: 1053000,
        currency: 'INR',
        isMock: true,
      },
    });
  }),

  http.post('*/api/payments/verify', async ({ request }) => {
    const body = (await request.json()) as { bookingId: string };
    return HttpResponse.json({
      success: true,
      message: 'Payment verified and booking confirmed successfully',
      booking: {
        ...mockBookings[0],
        id: body.bookingId,
        bookingNumber: 'SE-202612-MOCK99',
        status: 'CONFIRMED',
      },
    });
  }),

  // Wishlist & Notifications
  http.get('*/api/wishlist', () => {
    return HttpResponse.json({
      success: true,
      data: mockWishlist,
    });
  }),

  http.post('*/api/wishlist/toggle', () => {
    return HttpResponse.json({
      success: true,
      inWishlist: false,
      message: 'Removed from wishlist',
    });
  }),

  http.get('*/api/notifications', () => {
    return HttpResponse.json({
      success: true,
      data: mockNotifications,
    });
  }),

  http.patch('*/api/notifications/read-all', () => {
    return HttpResponse.json({ success: true });
  }),

  // Owner Portal
  http.get('*/api/owner/analytics', () => {
    return HttpResponse.json({
      success: true,
      data: mockOwnerAnalytics,
    });
  }),

  http.get('*/api/owner/hotels', () => {
    return HttpResponse.json({
      success: true,
      data: mockHotels,
    });
  }),

  http.get('*/api/owner/bookings', () => {
    return HttpResponse.json({
      success: true,
      data: mockBookings,
    });
  }),

  // Admin Portal (returns 403 for non-admin by default in tests unless overridden)
  http.get('*/api/admin/analytics', () => {
    return HttpResponse.json(
      { success: false, message: 'Access denied. Requires one of the following roles: ADMIN' },
      { status: 403 }
    );
  }),
];
