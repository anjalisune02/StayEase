import { describe, it, expect } from 'vitest';
import { apiRequest } from '../helpers/api.helper';
import {
  buildExpiredAccessToken,
  buildUntrustedAccessToken,
} from '../helpers/auth.helper';

describe('Auth Input Validation & Protected Route Guards (No-DB)', () => {
  describe('POST /api/auth/register validation', () => {
    it('rejects empty registration payload with 422 validation errors', async () => {
      const res = await apiRequest().post('/api/auth/register').send({});

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Validation failed');
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
    });

    it('rejects invalid email and short password with 422', async () => {
      const res = await apiRequest().post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      const fields = res.body.errors.map((e: { field: string }) => e.field);
      expect(fields).toContain('name');
      expect(fields).toContain('email');
      expect(fields).toContain('password');
    });

    it('rejects unsupported role values with 422', async () => {
      const res = await apiRequest().post('/api/auth/register').send({
        name: 'Valid Name',
        email: 'valid@stayease-test.local',
        password: 'Password123!',
        role: 'SUPERADMIN',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('rejects ADMIN public registration with 422', async () => {
      const res = await apiRequest().post('/api/auth/register').send({
        name: 'Escalation Attempt',
        email: 'admin-attempt@stayease-test.local',
        password: 'Password123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.map((e: { field: string }) => e.field)).toContain('role');
    });
  });

  describe('POST /api/auth/login validation', () => {
    it('rejects invalid email and missing password with 422', async () => {
      const res = await apiRequest().post('/api/auth/login').send({
        email: 'bad-email',
        password: '',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      const fields = res.body.errors.map((e: { field: string }) => e.field);
      expect(fields).toContain('email');
      expect(fields).toContain('password');
    });
  });

  describe('Protected routes reject missing, malformed, untrusted, and expired tokens', () => {
    const protectedEndpoints: Array<{ method: 'get' | 'post' | 'patch'; path: string }> = [
      { method: 'get', path: '/api/auth/me' },
      { method: 'patch', path: '/api/auth/profile' },
      { method: 'get', path: '/api/bookings/my-bookings' },
      { method: 'post', path: '/api/bookings' },
      { method: 'post', path: '/api/payments/create-order' },
      { method: 'get', path: '/api/wishlist' },
      { method: 'get', path: '/api/notifications' },
      { method: 'get', path: '/api/owner/analytics' },
      { method: 'get', path: '/api/owner/hotels' },
      { method: 'get', path: '/api/admin/analytics' },
      { method: 'get', path: '/api/admin/users' },
    ];

    it.each(protectedEndpoints)(
      'returns 401 when no token is provided for $method $path',
      async ({ method, path }) => {
        const res = await apiRequest()[method](path);

        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe('Authentication token is required');
      }
    );

    it('returns 401 for malformed Bearer token', async () => {
      const res = await apiRequest()
        .get('/api/auth/me')
        .set('Authorization', 'Bearer malformed.token.value');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid authentication token');
    });

    it('returns 401 for token signed with wrong secret', async () => {
      const badToken = buildUntrustedAccessToken({
        userId: 'user-1',
        email: 'user@stayease-test.local',
        role: 'CUSTOMER',
      });

      const res = await apiRequest()
        .get('/api/owner/analytics')
        .set('Authorization', `Bearer ${badToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid authentication token');
    });

    it('returns 401 for expired access token', async () => {
      const expiredToken = buildExpiredAccessToken({
        userId: 'user-1',
        email: 'user@stayease-test.local',
        role: 'ADMIN',
      });

      const res = await apiRequest()
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Token has expired');
    });
  });
});
