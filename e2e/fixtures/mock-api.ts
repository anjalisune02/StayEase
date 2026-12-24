import type { Page, Route } from '@playwright/test';

export const customer = {
  id: 'e2e-customer-1', email: 'customer.e2e@stayease.test', name: 'Rohit Verma',
  role: 'CUSTOMER', phoneNumber: '+91 98765 43210',
};
export const owner = {
  id: 'e2e-owner-1', email: 'owner.e2e@stayease.test', name: 'Rajesh Singhania',
  role: 'OWNER', phoneNumber: '+91 98111 22334',
};

const hotel = {
  id: 'hotel-e2e-1', slug: 'emerald-courtyard-pune', name: 'The Emerald Courtyard Pune',
  description: 'A serene boutique retreat in Koregaon Park.', address: 'Lane 7, Koregaon Park',
  city: 'Pune', state: 'Maharashtra', country: 'India', zipCode: '411001',
  starRating: 5, propertyType: 'BOUTIQUE', isApproved: true, isActive: true, stayEaseScore: 94,
  stayEaseScoreSummary: 'Exceptional hygiene and guest satisfaction.', ownerId: owner.id,
  images: [{ id: 'image-e2e-1', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', isPrimary: true, order: 0 }],
  rooms: [
    { id: 'room-e2e-1', hotelId: 'hotel-e2e-1', name: 'Deluxe Garden Room', type: 'DELUXE', description: 'King-bed garden room.', pricePerNight: 4500, capacityAdults: 2, capacityChildren: 1, totalRooms: 6, bedType: 'King Bed', sizeSqFt: 360, isActive: true },
    { id: 'room-e2e-2', hotelId: 'hotel-e2e-1', name: 'Royal Heritage Suite', type: 'SUITE', description: 'Suite with private balcony.', pricePerNight: 7500, capacityAdults: 3, capacityChildren: 2, totalRooms: 3, bedType: 'Super King Bed', sizeSqFt: 580, isActive: true },
  ],
  amenities: [{ id: 'amenity-e2e-1', name: 'Free High-Speed Wi-Fi', category: 'TECH', icon: 'wifi' }],
  startingPrice: 4500, averageRating: 4.8, totalReviews: 24, reviewCount: 24,
};

const booking = {
  id: 'booking-e2e-1', bookingNumber: 'SE-E2E-MOCK99', userId: customer.id, hotelId: hotel.id,
  roomId: hotel.rooms[0].id, checkIn: '2027-02-10T00:00:00.000Z', checkOut: '2027-02-12T00:00:00.000Z',
  nights: 2, roomsBooked: 1, adults: 2, children: 0, basePrice: 9000, taxAmount: 1080,
  serviceFee: 450, discountAmount: 0, totalPrice: 10530, currency: 'INR', status: 'CONFIRMED',
  createdAt: '2026-12-20T12:00:00.000Z', hotel, room: hotel.rooms[0],
  guests: [{ id: 'guest-e2e-1', fullName: customer.name, email: customer.email, phone: customer.phoneNumber, isPrimary: true }],
};

const json = (route: Route, body: unknown, status = 200) => route.fulfill({
  status, contentType: 'application/json', body: JSON.stringify(body),
});

function userForRequest(route: Route) {
  return route.request().headers().authorization === 'Bearer mock-owner-token' ? owner : customer;
}

/** Installs deterministic API mocks before navigating to the SPA. */
export async function mockApi(page: Page) {
  await page.route(/^https?:\/\/[^/]+\/api(?:\/|$)/, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();

    if (path === '/api/auth/login' && method === 'POST') {
      const body = request.postDataJSON() as { email?: string };
      const user = body.email === owner.email ? owner : customer;
      const token = user.role === 'OWNER' ? 'mock-owner-token' : 'mock-customer-token';
      return json(route, { success: true, data: { user, accessToken: token, refreshToken: 'mock-refresh-token' } });
    }
    if (path === '/api/auth/register' && method === 'POST') {
      const body = request.postDataJSON() as { name?: string; email?: string; phoneNumber?: string; role?: string };
      const user = { ...customer, id: 'e2e-new-customer', name: body.name || customer.name, email: body.email || customer.email, phoneNumber: body.phoneNumber, role: body.role || 'CUSTOMER' };
      return json(route, { success: true, data: { user, accessToken: 'mock-customer-token', refreshToken: 'mock-refresh-token' } }, 201);
    }
    if (path === '/api/auth/me' && method === 'GET') return json(route, { success: true, data: userForRequest(route) });
    if (path === '/api/auth/logout' && method === 'POST') return json(route, { success: true });
    if (path === '/api/auth/profile' && method === 'PATCH') return json(route, { success: true, data: { ...customer, ...(request.postDataJSON() as object) } });
    if (path === '/api/hotels/smart-search') return json(route, { success: true, smartFilters: { city: 'Pune', explanation: 'Filters derived from query: Located in Pune' }, data: [hotel], pagination: { total: 1, page: 1, limit: 9, totalPages: 1 } });
    if (path === '/api/hotels' && method === 'GET') return json(route, { success: true, data: [hotel], pagination: { total: 1, page: 1, limit: 9, totalPages: 1 } });
    if (path.startsWith('/api/hotels/') && method === 'GET') return json(route, { success: true, data: hotel });
    if (path === '/api/bookings' && method === 'POST') return json(route, { success: true, data: { ...booking, status: 'PENDING' } }, 201);
    if (path === '/api/bookings/my-bookings') return json(route, { success: true, data: [booking] });
    if (path === '/api/payments/create-order') return json(route, { success: true, data: { orderId: 'order_e2e_123', amount: 1053000, currency: 'INR', isMock: true } });
    if (path === '/api/payments/verify') return json(route, { success: true, booking });
    if (path === '/api/wishlist') return json(route, { success: true, data: [] });
    if (path === '/api/notifications') return json(route, { success: true, data: [] });
    if (path === '/api/owner/analytics') return json(route, { success: true, data: { kpi: { totalRevenue: 125000, totalBookings: 12, occupancyRate: '82%', averageRating: 4.8, totalHotels: 1, totalRooms: 9 }, charts: { revenueOverTime: [], roomTypeDistribution: [] } } });
    if (path === '/api/owner/hotels') return json(route, { success: true, data: [hotel] });
    if (path === '/api/owner/bookings') return json(route, { success: true, data: [booking] });
    return json(route, { success: false, message: `Unhandled E2E mock: ${method} ${path}` }, 404);
  });
}

export async function setSession(page: Page, user = customer) {
  const token = user.role === 'OWNER' ? 'mock-owner-token' : 'mock-customer-token';
  await page.addInitScript(({ savedUser, savedToken }) => {
    localStorage.setItem('user', JSON.stringify(savedUser));
    localStorage.setItem('accessToken', savedToken);
    localStorage.setItem('refreshToken', 'mock-refresh-token');
  }, { savedUser: user, savedToken: token });
}
