import 'dotenv/config';
import { PrismaClient, PropertyType, RoomType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { assertSafeDemoSeedEnvironment } from './demoSeedGuard';

const prisma = new PrismaClient();
const DEMO_PASSWORD = 'Password123!';
const INTERIOR_IMAGE = 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80';

type HotelSeed = {
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  starRating: number;
  propertyType: PropertyType;
  score: number;
  image: string;
  amenityNames: string[];
  basePrice: number;
};

const amenitySeeds = [
  { name: 'Free High-Speed Wi-Fi', category: 'CONNECTIVITY', icon: 'Wifi' },
  { name: 'Swimming Pool', category: 'WELLNESS', icon: 'Waves' },
  { name: 'Complimentary Breakfast', category: 'DINING', icon: 'Coffee' },
  { name: 'Fitness Center & Gym', category: 'WELLNESS', icon: 'Dumbbell' },
  { name: 'Free Valet Parking', category: 'BASIC', icon: 'Car' },
  { name: 'Multi-Cuisine Restaurant', category: 'DINING', icon: 'Utensils' },
  { name: 'Air Conditioning', category: 'BASIC', icon: 'Wind' },
  { name: '24/7 Room Service', category: 'BASIC', icon: 'Bell' },
];

// All property names, descriptions, and addresses are fictional.
const hotelSeeds: HotelSeed[] = [
  { name: 'Harbourlight House', slug: 'demo-harbourlight-house-mumbai', description: 'A polished waterfront retreat near Colaba with warm service, quiet rooms, and city-facing terraces.', address: '18 Seafront Promenade, Colaba', city: 'Mumbai', state: 'Maharashtra', zipCode: '400005', starRating: 5, propertyType: 'HOTEL', score: 94, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 9200 },
  { name: 'Banyan Grove Residency', slug: 'demo-banyan-grove-residency-pune', description: 'A leafy Koregaon Park stay with generous workspaces, a relaxed breakfast room, and a calm courtyard pool.', address: '42 Banyan Lane, Koregaon Park', city: 'Pune', state: 'Maharashtra', zipCode: '411001', starRating: 4, propertyType: 'BOUTIQUE', score: 90, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 5100 },
  { name: 'Deccan Courtyard Hotel', slug: 'demo-deccan-courtyard-hotel-pune', description: 'An easygoing business hotel in central Pune with contemporary interiors and dependable all-day dining.', address: '9 Civic Square, Shivajinagar', city: 'Pune', state: 'Maharashtra', zipCode: '411005', starRating: 4, propertyType: 'HOTEL', score: 86, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 4200 },
  { name: 'Coconut Bay Retreat', slug: 'demo-coconut-bay-retreat-goa', description: 'A breezy coastal hideaway with sunlit verandas, a lagoon pool, and unhurried meals made with local produce.', address: '27 Tide Road, Candolim', city: 'Goa', state: 'Goa', zipCode: '403515', starRating: 5, propertyType: 'RESORT', score: 95, image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Multi-Cuisine Restaurant', 'Air Conditioning', '24/7 Room Service'], basePrice: 10800 },
  { name: 'Monsoon Palm Villas', slug: 'demo-monsoon-palm-villas-goa', description: 'Private garden villas for slow beach breaks, offering a tranquil pool deck and attentive local hosts.', address: '6 Palm Grove, Assagao', city: 'Goa', state: 'Goa', zipCode: '403507', starRating: 4, propertyType: 'VILLA', score: 89, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Free Valet Parking', 'Air Conditioning', '24/7 Room Service'], basePrice: 7600 },
  { name: 'Sahyadri Vista Lodge', slug: 'demo-sahyadri-vista-lodge-lonavala', description: 'A hillside lodge where misty valley views, bonfire evenings, and family-friendly rooms set the pace.', address: '88 Ridge View Road, Tungarli', city: 'Lonavala', state: 'Maharashtra', zipCode: '410401', starRating: 4, propertyType: 'RESORT', score: 88, image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 5800 },
  { name: 'Amber Arch Haveli', slug: 'demo-amber-arch-haveli-jaipur', description: 'A welcoming heritage-inspired stay filled with hand-painted details, peaceful terraces, and Rajasthani flavours.', address: '14 Amber Gate Road, Bani Park', city: 'Jaipur', state: 'Rajasthan', zipCode: '302016', starRating: 5, propertyType: 'BOUTIQUE', score: 93, image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 8300 },
  { name: 'Pink City Veranda', slug: 'demo-pink-city-veranda-jaipur', description: 'A bright, modern base for exploring Jaipur, with a shaded rooftop restaurant and thoughtful family rooms.', address: '3 Rose Market, Civil Lines', city: 'Jaipur', state: 'Rajasthan', zipCode: '302006', starRating: 4, propertyType: 'HOTEL', score: 84, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 3900 },
  { name: 'Juniper House Delhi', slug: 'demo-juniper-house-delhi', description: 'A sophisticated Connaught Place address combining quiet guest rooms, a fitness studio, and easy city access.', address: '51 Juniper Avenue, Connaught Place', city: 'Delhi', state: 'Delhi', zipCode: '110001', starRating: 5, propertyType: 'HOTEL', score: 92, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Multi-Cuisine Restaurant', 'Air Conditioning', '24/7 Room Service'], basePrice: 8800 },
  { name: 'Lodhi Garden Inn', slug: 'demo-lodhi-garden-inn-delhi', description: 'A relaxed city inn near green spaces, designed for practical stays with comfortable rooms and bright breakfasts.', address: '12 Garden Walk, Lodhi Colony', city: 'Delhi', state: 'Delhi', zipCode: '110003', starRating: 3, propertyType: 'HOTEL', score: 80, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Complimentary Breakfast', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 3300 },
  { name: 'Garden Circuit Suites', slug: 'demo-garden-circuit-suites-bengaluru', description: 'A refined Bengaluru hotel offering leafy views, business-ready suites, and a serene outdoor pool.', address: '21 Orchard Loop, Indiranagar', city: 'Bengaluru', state: 'Karnataka', zipCode: '560038', starRating: 5, propertyType: 'HOTEL', score: 91, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 7800 },
  { name: 'Indigo Workstay', slug: 'demo-indigo-workstay-bengaluru', description: 'A smart, friendly stay for short work trips, with quiet rooms, flexible dining, and quick access to the city.', address: '74 Indigo Street, Koramangala', city: 'Bengaluru', state: 'Karnataka', zipCode: '560034', starRating: 4, propertyType: 'HOTEL', score: 85, image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Free Valet Parking', 'Air Conditioning'], basePrice: 4600 },
  { name: 'Pearl Lake Residency', slug: 'demo-pearl-lake-residency-hyderabad', description: 'A polished lakeside retreat with generous rooms, an inviting pool, and a menu inspired by the Deccan.', address: '5 Pearl Lake Drive, Banjara Hills', city: 'Hyderabad', state: 'Telangana', zipCode: '500034', starRating: 5, propertyType: 'HOTEL', score: 90, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Fitness Center & Gym', 'Multi-Cuisine Restaurant', 'Air Conditioning'], basePrice: 6900 },
  { name: 'Cedar Snow Lodge', slug: 'demo-cedar-snow-lodge-manali', description: 'A cosy mountain lodge with cedar-lined rooms, warming local food, and broad views of the Himalayan valley.', address: '10 Cedar Bend, Old Manali', city: 'Manali', state: 'Himachal Pradesh', zipCode: '175131', starRating: 4, propertyType: 'RESORT', score: 87, image: 'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Complimentary Breakfast', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning', '24/7 Room Service'], basePrice: 5200 },
  { name: 'Aravalli Watercourt', slug: 'demo-aravalli-watercourt-udaipur', description: 'A graceful lake-city escape with a quiet water court, intimate dining, and rooms made for lingering sunsets.', address: '36 Lake Court, Fateh Sagar', city: 'Udaipur', state: 'Rajasthan', zipCode: '313001', starRating: 5, propertyType: 'BOUTIQUE', score: 96, image: 'https://images.unsplash.com/photo-1584132915807-fd1f5fbc078f?auto=format&fit=crop&w=1200&q=80', amenityNames: ['Free High-Speed Wi-Fi', 'Swimming Pool', 'Complimentary Breakfast', 'Free Valet Parking', 'Multi-Cuisine Restaurant', 'Air Conditioning', '24/7 Room Service'], basePrice: 11200 },
];

const roomTemplates: Array<{ name: string; type: RoomType; multiplier: number; adults: number; children: number; total: number; bed: string; size: number }> = [
  { name: 'Standard Retreat', type: 'STANDARD', multiplier: 1, adults: 2, children: 1, total: 10, bed: 'Queen Bed', size: 280 },
  { name: 'Deluxe Escape', type: 'DELUXE', multiplier: 1.35, adults: 2, children: 1, total: 8, bed: 'King Bed', size: 360 },
  { name: 'Premium Club Room', type: 'EXECUTIVE', multiplier: 1.8, adults: 3, children: 1, total: 5, bed: 'King Bed', size: 460 },
  { name: 'Signature Suite', type: 'SUITE', multiplier: 2.55, adults: 3, children: 2, total: 3, bed: 'Super King Bed', size: 690 },
];

async function main() {
  assertSafeDemoSeedEnvironment();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const owner = await prisma.user.upsert({
    where: { email: 'demo.host@stayease.demo' },
    update: {
      password: passwordHash,
      name: 'Mira Kapoor',
      role: 'OWNER',
      phoneNumber: '+91 90000 10001',
      isSuspended: false,
    },
    create: {
      email: 'demo.host@stayease.demo',
      password: passwordHash,
      name: 'Mira Kapoor',
      role: 'OWNER',
      phoneNumber: '+91 90000 10001',
    },
  });
  const customerDefinitions = [
    ['demo.traveler@stayease.demo', 'Aarav Mehta', '+91 90000 10011'], ['demo.kavya@stayease.demo', 'Kavya Nair', '+91 90000 10012'], ['demo.ishaan@stayease.demo', 'Ishaan Roy', '+91 90000 10013'], ['demo.anaya@stayease.demo', 'Anaya Shah', '+91 90000 10014'], ['demo.rhea@stayease.demo', 'Rhea Menon', '+91 90000 10015'],
  ] as const;
  const customers = await Promise.all(
    customerDefinitions.map(([email, name, phoneNumber]) =>
      prisma.user.upsert({
        where: { email },
        update: {
          password: passwordHash,
          name,
          role: 'CUSTOMER',
          phoneNumber,
          isSuspended: false,
        },
        create: { email, password: passwordHash, name, role: 'CUSTOMER', phoneNumber },
      })
    )
  );

  const amenityIds = new Map<string, string>();
  for (const amenity of amenitySeeds) {
    const record = await prisma.amenity.upsert({ where: { name: amenity.name }, update: {}, create: amenity });
    amenityIds.set(amenity.name, record.id);
  }

  const hotels = [];
  for (const seed of hotelSeeds) {
    const hotel = await prisma.hotel.upsert({
      where: { slug: seed.slug }, update: {},
      create: { name: seed.name, slug: seed.slug, description: seed.description, address: seed.address, city: seed.city, state: seed.state, country: 'India', zipCode: seed.zipCode, starRating: seed.starRating, propertyType: seed.propertyType, ownerId: owner.id, isApproved: true, isActive: true, stayEaseScore: seed.score, stayEaseScoreSummary: 'Strong guest sentiment, useful amenities, and a carefully selected local setting.' },
    });
    hotels.push(hotel);
    for (const [order, url] of [seed.image, INTERIOR_IMAGE].entries()) {
      if (!(await prisma.hotelImage.findFirst({ where: { hotelId: hotel.id, url } }))) {
        await prisma.hotelImage.create({ data: { hotelId: hotel.id, url, caption: `${seed.name} ${order === 0 ? 'exterior' : 'interior'}`, isPrimary: order === 0, order } });
      }
    }
    for (const amenityName of seed.amenityNames) {
      const amenityId = amenityIds.get(amenityName);
      if (amenityId) await prisma.hotelAmenity.upsert({ where: { hotelId_amenityId: { hotelId: hotel.id, amenityId } }, update: {}, create: { hotelId: hotel.id, amenityId } });
    }
    for (const template of roomTemplates) {
      const roomName = `${seed.name} ${template.name}`;
      let room = await prisma.room.findFirst({ where: { hotelId: hotel.id, name: roomName } });
      if (!room) room = await prisma.room.create({ data: { hotelId: hotel.id, name: roomName, type: template.type, description: `${template.name} with ${template.bed.toLowerCase()}, a restful sitting area, and thoughtful in-room comforts.`, pricePerNight: Math.round(seed.basePrice * template.multiplier / 100) * 100, capacityAdults: template.adults, capacityChildren: template.children, totalRooms: template.total, bedType: template.bed, sizeSqFt: template.size, isActive: true } });
      if (!(await prisma.roomImage.findFirst({ where: { roomId: room.id, url: seed.image } }))) await prisma.roomImage.create({ data: { roomId: room.id, url: seed.image, isPrimary: true } });
    }
  }

  const bookingSeeds = [
    { number: 'DEMO-2026-001', customer: 0, hotel: 1, room: 1, offset: -40, nights: 3, status: 'COMPLETED' as const, rating: 5, comment: 'The courtyard was peaceful and the team made the entire stay feel effortless.' },
    { number: 'DEMO-2026-002', customer: 1, hotel: 3, room: 2, offset: 18, nights: 4, status: 'CONFIRMED' as const },
    { number: 'DEMO-2026-003', customer: 2, hotel: 0, room: 0, offset: -17, nights: 2, status: 'COMPLETED' as const, rating: 4, comment: 'Excellent harbour views, a comfortable room, and a very good breakfast.' },
    { number: 'DEMO-2026-004', customer: 3, hotel: 6, room: 3, offset: 32, nights: 2, status: 'PENDING' as const },
    { number: 'DEMO-2026-005', customer: 4, hotel: 13, room: 1, offset: -72, nights: 3, status: 'COMPLETED' as const, rating: 5, comment: 'A beautiful mountain stay with kind staff and a cosy room after long walks.' },
    { number: 'DEMO-2026-006', customer: 0, hotel: 14, room: 2, offset: 47, nights: 2, status: 'CONFIRMED' as const },
    { number: 'DEMO-2026-007', customer: 1, hotel: 10, room: 0, offset: -22, nights: 1, status: 'CANCELLED' as const },
    { number: 'DEMO-2026-008', customer: 2, hotel: 8, room: 3, offset: 61, nights: 2, status: 'PENDING' as const },
  ];

  for (const bookingSeed of bookingSeeds) {
    const hotel = hotels[bookingSeed.hotel];
    const room = await prisma.room.findFirstOrThrow({ where: { hotelId: hotel.id, name: `${hotelSeeds[bookingSeed.hotel].name} ${roomTemplates[bookingSeed.room].name}` } });
    const checkIn = new Date(); checkIn.setDate(checkIn.getDate() + bookingSeed.offset); checkIn.setHours(12, 0, 0, 0);
    const checkOut = new Date(checkIn); checkOut.setDate(checkOut.getDate() + bookingSeed.nights);
    const basePrice = room.pricePerNight * bookingSeed.nights; const taxAmount = Math.round(basePrice * 0.12); const serviceFee = Math.round(basePrice * 0.05); const totalPrice = basePrice + taxAmount + serviceFee; const customer = customers[bookingSeed.customer];
    const booking = await prisma.booking.upsert({
      where: { bookingNumber: bookingSeed.number }, update: {},
      create: { bookingNumber: bookingSeed.number, userId: customer.id, hotelId: hotel.id, roomId: room.id, checkIn, checkOut, nights: bookingSeed.nights, roomsBooked: 1, adults: 2, children: 0, basePrice, taxAmount, serviceFee, totalPrice, status: bookingSeed.status, cancelledAt: bookingSeed.status === 'CANCELLED' ? new Date() : undefined, guests: { create: { fullName: customer.name, email: customer.email, phone: customer.phoneNumber, isPrimary: true } }, payment: { create: { paymentMethod: 'DEMO_CARD', amount: totalPrice, status: bookingSeed.status === 'PENDING' ? 'PENDING' : bookingSeed.status === 'CANCELLED' ? 'REFUNDED' : 'PAID', transactionId: `demo-${bookingSeed.number.toLowerCase()}` } } },
    });
    if (bookingSeed.rating && !(await prisma.review.findUnique({ where: { bookingId: booking.id } }))) await prisma.review.create({ data: { userId: customer.id, hotelId: hotel.id, bookingId: booking.id, rating: bookingSeed.rating, cleanliness: bookingSeed.rating, comfort: bookingSeed.rating, location: bookingSeed.rating, service: bookingSeed.rating, value: bookingSeed.rating - 1, comment: bookingSeed.comment!, isVerified: true } });
  }
  console.log(`Demo seed complete: ${hotelSeeds.length} hotels, ${hotelSeeds.length * roomTemplates.length} rooms, ${customers.length} customers, and ${bookingSeeds.length} bookings.`);
}

main().catch((error: Error) => { console.error('Demo seed failed:', error.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
