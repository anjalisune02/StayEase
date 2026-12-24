import { config } from '../../src/config';
import { prisma } from '../../src/utils/prisma';
import { assertSafeTestDatabaseUrl, REQUIRED_TEST_DB_NAME } from '../setup/dbGuard';

const trackedUserIds = new Set<string>();

/**
 * Registers a test-created user ID so cleanup only deletes records created by the test suite.
 */
export function trackTestUserId(userId: string): void {
  trackedUserIds.add(userId);
}

/**
 * Verifies both configured URLs and the live PostgreSQL connection target `stayease_test`
 * before any test database query or cleanup runs.
 */
export async function assertSafeTestDatabaseConnection(): Promise<void> {
  assertSafeTestDatabaseUrl(process.env.DATABASE_URL);
  assertSafeTestDatabaseUrl(config.databaseUrl);

  const result = await prisma.$queryRaw<Array<{ db_name: string }>>`
    SELECT current_database() AS db_name
  `;
  const activeDb = result[0]?.db_name;

  if (activeDb !== REQUIRED_TEST_DB_NAME) {
    throw new Error(
      `Test database guard blocked execution: connected to "${activeDb || '(unknown)'}", expected "${REQUIRED_TEST_DB_NAME}".`
    );
  }
}

/**
 * Deletes only records owned by tracked test user IDs in `stayease_test`.
 * Never truncates, drops, or modifies non-test records.
 */
export async function cleanupTrackedTestRecords(): Promise<void> {
  if (trackedUserIds.size === 0) {
    return;
  }

  await assertSafeTestDatabaseConnection();

  const userIds = Array.from(trackedUserIds);

  const userHotels = await prisma.hotel.findMany({
    where: { ownerId: { in: userIds } },
    select: { id: true },
  });
  const hotelIds = userHotels.map((h) => h.id);

  const relatedBookings = await prisma.booking.findMany({
    where: {
      OR: [{ userId: { in: userIds } }, ...(hotelIds.length ? [{ hotelId: { in: hotelIds } }] : [])],
    },
    select: { id: true },
  });
  const bookingIds = relatedBookings.map((b) => b.id);

  await prisma.$transaction(async (tx) => {
    if (bookingIds.length > 0) {
      await tx.review.deleteMany({ where: { bookingId: { in: bookingIds } } });
      await tx.payment.deleteMany({ where: { bookingId: { in: bookingIds } } });
      await tx.bookingGuest.deleteMany({ where: { bookingId: { in: bookingIds } } });
      await tx.booking.deleteMany({ where: { id: { in: bookingIds } } });
    }

    await tx.review.deleteMany({ where: { userId: { in: userIds } } });

    if (hotelIds.length > 0) {
      await tx.review.deleteMany({ where: { hotelId: { in: hotelIds } } });
      await tx.wishlist.deleteMany({ where: { hotelId: { in: hotelIds } } });
      await tx.hotelAmenity.deleteMany({ where: { hotelId: { in: hotelIds } } });
      await tx.hotelImage.deleteMany({ where: { hotelId: { in: hotelIds } } });

      const hotelRooms = await tx.room.findMany({
        where: { hotelId: { in: hotelIds } },
        select: { id: true },
      });
      const roomIds = hotelRooms.map((r) => r.id);
      if (roomIds.length > 0) {
        await tx.roomImage.deleteMany({ where: { roomId: { in: roomIds } } });
        await tx.room.deleteMany({ where: { id: { in: roomIds } } });
      }

      await tx.hotel.deleteMany({ where: { id: { in: hotelIds } } });
    }

    await tx.wishlist.deleteMany({ where: { userId: { in: userIds } } });
    await tx.notification.deleteMany({ where: { userId: { in: userIds } } });
    await tx.refreshToken.deleteMany({ where: { userId: { in: userIds } } });
    await tx.passwordResetToken.deleteMany({ where: { userId: { in: userIds } } });
    await tx.user.deleteMany({ where: { id: { in: userIds } } });
  });

  trackedUserIds.clear();
}
