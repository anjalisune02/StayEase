import { describe, it, expect } from 'vitest';
import { apiRequest } from '../helpers/api.helper';
import { assertSafeTestDatabaseUrl } from '../setup/dbGuard';
import { config } from '../../src/config';

describe('API Health & Environment Isolation', () => {
  it('enforces test isolation targeting only stayease_test', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(() => assertSafeTestDatabaseUrl(process.env.DATABASE_URL)).not.toThrow();
    expect(() => assertSafeTestDatabaseUrl(config.databaseUrl)).not.toThrow();
    expect(() =>
      assertSafeTestDatabaseUrl('postgresql://user:pass@localhost:5432/stayease_db')
    ).toThrow(/stayease_test/);
  });

  it('GET /api/health returns healthy status payload without requiring DB', async () => {
    const res = await apiRequest().get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('StayEase API');
    expect(typeof res.body.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);
  });

  it('returns 404 JSON error for undefined API routes', async () => {
    const res = await apiRequest().get('/api/does-not-exist-route');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('/api/does-not-exist-route');
  });
});
