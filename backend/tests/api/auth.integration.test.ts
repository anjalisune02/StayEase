import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { prisma } from '../../src/utils/prisma';
import { apiRequest, authGet, authPatch } from '../helpers/api.helper';
import {
  buildTestUserPayload,
  createPersistedTestUser,
  loginViaApi,
  registerCustomerViaApi,
} from '../helpers/auth.helper';
import {
  assertSafeTestDatabaseConnection,
  cleanupTrackedTestRecords,
} from '../helpers/db.helper';
import { REQUIRED_TEST_DB_NAME } from '../setup/dbGuard';

describe('Auth & RBAC Database Integration Tests (stayease_test)', () => {
  let verifiedDatabaseName = '';

  beforeAll(async () => {
    await assertSafeTestDatabaseConnection();
    const result = await prisma.$queryRaw<Array<{ db_name: string }>>`
      SELECT current_database() AS db_name
    `;
    verifiedDatabaseName = result[0]?.db_name ?? '';
  });

  afterEach(async () => {
    await cleanupTrackedTestRecords();
  });

  afterAll(async () => {
    await cleanupTrackedTestRecords();
    await prisma.$disconnect();
  });

  it('connects exclusively to stayease_test and never to stayease_db', () => {
    expect(verifiedDatabaseName).toBe(REQUIRED_TEST_DB_NAME);
    expect(verifiedDatabaseName).not.toBe('stayease_db');
  });

  describe('Customer registration', () => {
    it('registers a new customer, persists user, issues tokens, and sets httpOnly refreshToken cookie', async () => {
      const { payload, response } = await registerCustomerViaApi();

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Account registered successfully');
      expect(response.body.data.user.email).toBe(payload.email.toLowerCase());
      expect(response.body.data.user.name).toBe(payload.name);
      expect(response.body.data.user.role).toBe('CUSTOMER');
      expect(response.body.data.user.password).toBeUndefined();
      expect(typeof response.body.data.accessToken).toBe('string');
      expect(response.body.data.refreshToken).toBeUndefined();

      const setCookie = response.headers['set-cookie'] as string[] | undefined;
      expect(Array.isArray(setCookie)).toBe(true);
      const refreshCookie = setCookie?.find((c) => c.startsWith('refreshToken='));
      expect(refreshCookie).toBeDefined();
      expect(refreshCookie).toContain('HttpOnly');
      expect(refreshCookie).toContain('SameSite=Lax');

      const dbUser = await prisma.user.findUnique({
        where: { id: response.body.data.user.id },
      });
      expect(dbUser).not.toBeNull();
      expect(dbUser?.email).toBe(payload.email.toLowerCase());
      expect(dbUser?.password).not.toBe(payload.password);

      const storedTokens = await prisma.refreshToken.findMany({
        where: { userId: response.body.data.user.id },
      });
      expect(storedTokens).toHaveLength(1);
      expect(storedTokens[0].revoked).toBe(false);
    });

    it('rejects duplicate email registration (case-insensitive) with 400', async () => {
      const { payload, response: firstRes } = await registerCustomerViaApi();
      expect(firstRes.status).toBe(201);

      const dupRes = await apiRequest()
        .post('/api/auth/register')
        .send({
          name: 'Duplicate Customer',
          email: payload.email.toUpperCase(),
          password: payload.password,
        });

      expect(dupRes.status).toBe(400);
      expect(dupRes.body.success).toBe(false);
      expect(dupRes.body.message).toBe('An account with this email address already exists');
    });
  });

  describe('Customer login & authentication edge cases', () => {
    it('logs in an existing customer with valid credentials and sets refreshToken cookie', async () => {
      const { user, password } = await createPersistedTestUser('CUSTOMER');

      const res = await loginViaApi(user.email, password);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Login successful');
      expect(res.body.data.user.id).toBe(user.id);
      expect(res.body.data.user.email).toBe(user.email);
      expect(res.body.data.user.role).toBe('CUSTOMER');
      expect(res.body.data.user.password).toBeUndefined();
      expect(typeof res.body.data.accessToken).toBe('string');
      expect(res.body.data.refreshToken).toBeUndefined();

      const setCookie = res.headers['set-cookie'] as string[] | undefined;
      expect(setCookie?.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly'))).toBe(
        true
      );
    });

    it('rejects invalid password with 401', async () => {
      const { user } = await createPersistedTestUser('CUSTOMER');

      const res = await loginViaApi(user.email, 'WrongPassword!999');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('rejects nonexistent user email with 401', async () => {
      const nonexistent = buildTestUserPayload();

      const res = await loginViaApi(nonexistent.email, nonexistent.password);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('blocks suspended user on login (401) and on protected routes (403)', async () => {
      const { user, password, accessToken } = await createPersistedTestUser('CUSTOMER', {
        isSuspended: true,
      });

      const loginRes = await loginViaApi(user.email, password);
      expect(loginRes.status).toBe(401);
      expect(loginRes.body.success).toBe(false);
      expect(loginRes.body.message).toContain('suspended');

      const meRes = await authGet('/api/auth/me', accessToken);
      expect(meRes.status).toBe(403);
      expect(meRes.body.success).toBe(false);
      expect(meRes.body.message).toContain('suspended');
    });
  });

  describe('Protected routes & role-based authorization', () => {
    it('allows authenticated customer to read and update profile, and access customer endpoints', async () => {
      const { user, accessToken } = await createPersistedTestUser('CUSTOMER');

      const meRes = await authGet('/api/auth/me', accessToken);
      expect(meRes.status).toBe(200);
      expect(meRes.body.success).toBe(true);
      expect(meRes.body.data.id).toBe(user.id);
      expect(meRes.body.data.email).toBe(user.email);

      const updateRes = await authPatch('/api/auth/profile', accessToken, {
        name: 'Updated Test Customer',
      });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.name).toBe('Updated Test Customer');

      const bookingsRes = await authGet('/api/bookings/my-bookings', accessToken);
      expect(bookingsRes.status).toBe(200);
      expect(Array.isArray(bookingsRes.body.data)).toBe(true);

      const wishlistRes = await authGet('/api/wishlist', accessToken);
      expect(wishlistRes.status).toBe(200);
      expect(Array.isArray(wishlistRes.body.data)).toBe(true);

      const notifRes = await authGet('/api/notifications', accessToken);
      expect(notifRes.status).toBe(200);
      expect(Array.isArray(notifRes.body.data)).toBe(true);
    });

    it('blocks CUSTOMER from owner and admin routes with 403', async () => {
      const { accessToken } = await createPersistedTestUser('CUSTOMER');

      const ownerAnalyticsRes = await authGet('/api/owner/analytics', accessToken);
      expect(ownerAnalyticsRes.status).toBe(403);
      expect(ownerAnalyticsRes.body.success).toBe(false);

      const ownerHotelsRes = await authGet('/api/owner/hotels', accessToken);
      expect(ownerHotelsRes.status).toBe(403);

      const adminAnalyticsRes = await authGet('/api/admin/analytics', accessToken);
      expect(adminAnalyticsRes.status).toBe(403);
      expect(adminAnalyticsRes.body.success).toBe(false);

      const adminUsersRes = await authGet('/api/admin/users', accessToken);
      expect(adminUsersRes.status).toBe(403);
    });

    it('allows OWNER on owner routes and blocks OWNER from admin routes with 403', async () => {
      const { accessToken } = await createPersistedTestUser('OWNER');

      const ownerAnalyticsRes = await authGet('/api/owner/analytics', accessToken);
      expect(ownerAnalyticsRes.status).toBe(200);
      expect(ownerAnalyticsRes.body.success).toBe(true);

      const ownerHotelsRes = await authGet('/api/owner/hotels', accessToken);
      expect(ownerHotelsRes.status).toBe(200);

      const ownerBookingsRes = await authGet('/api/owner/bookings', accessToken);
      expect(ownerBookingsRes.status).toBe(200);

      const adminAnalyticsRes = await authGet('/api/admin/analytics', accessToken);
      expect(adminAnalyticsRes.status).toBe(403);
    });

    it('allows ADMIN on both owner and admin routes', async () => {
      const { accessToken } = await createPersistedTestUser('ADMIN');

      const ownerAnalyticsRes = await authGet('/api/owner/analytics', accessToken);
      expect(ownerAnalyticsRes.status).toBe(200);

      const adminAnalyticsRes = await authGet('/api/admin/analytics', accessToken);
      expect(adminAnalyticsRes.status).toBe(200);
      expect(adminAnalyticsRes.body.success).toBe(true);

      const adminUsersRes = await authGet('/api/admin/users', accessToken);
      expect(adminUsersRes.status).toBe(200);
      expect(adminUsersRes.body.success).toBe(true);

      const adminHotelsRes = await authGet('/api/admin/hotels', accessToken);
      expect(adminHotelsRes.status).toBe(200);
    });
  });

  describe('Token rotation & cookie handling', () => {
    it('rotates refresh token on /api/auth/refresh, updates cookie, and rejects reuse of old token', async () => {
      const { user, password } = await createPersistedTestUser('CUSTOMER');
      const loginRes = await loginViaApi(user.email, password);
      const loginCookies = loginRes.headers['set-cookie'] as string[] | undefined;
      const initialCookie = loginCookies?.find((c) => c.startsWith('refreshToken='));
      expect(initialCookie).toBeDefined();
      const initialRefreshToken = initialCookie!.split(';')[0];

      // Cross the 1-second JWT iat boundary so the rotated token gets a distinct iat claim
      await new Promise((resolve) => setTimeout(resolve, 1100));

      const refreshRes = await apiRequest()
        .post('/api/auth/refresh')
        .set('Cookie', [initialRefreshToken]);

      expect(refreshRes.status).toBe(200);
      expect(refreshRes.body.success).toBe(true);
      expect(typeof refreshRes.body.data.accessToken).toBe('string');
      expect(refreshRes.body.data.refreshToken).toBeUndefined();

      const setCookie = refreshRes.headers['set-cookie'] as string[] | undefined;
      expect(setCookie?.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly'))).toBe(
        true
      );

      // Verify old refresh token was revoked and cannot be reused
      const reuseRes = await apiRequest()
        .post('/api/auth/refresh')
        .set('Cookie', [initialRefreshToken]);
      expect(reuseRes.status).toBe(401);
      expect(reuseRes.body.success).toBe(false);
    });

    it('revokes refresh token on /api/auth/logout and clears refreshToken cookie', async () => {
      const { user, password } = await createPersistedTestUser('CUSTOMER');
      const loginRes = await loginViaApi(user.email, password);
      const loginCookies = loginRes.headers['set-cookie'] as string[] | undefined;
      const refreshCookie = loginCookies?.find((c) => c.startsWith('refreshToken='));
      expect(refreshCookie).toBeDefined();
      const refreshToken = refreshCookie!.split(';')[0];

      const logoutRes = await apiRequest()
        .post('/api/auth/logout')
        .set('Cookie', [refreshToken]);

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.success).toBe(true);

      const setCookie = logoutRes.headers['set-cookie'] as string[] | undefined;
      const clearedCookie = setCookie?.find((c) => c.startsWith('refreshToken='));
      expect(clearedCookie).toBeDefined();
      expect(clearedCookie).toContain('refreshToken=;');

      const refreshAfterLogout = await apiRequest()
        .post('/api/auth/refresh')
        .set('Cookie', [refreshToken]);
      expect(refreshAfterLogout.status).toBe(401);
    });
  });
});
