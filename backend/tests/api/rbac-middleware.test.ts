import express, { Response } from 'express';
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { authorize } from '../../src/middleware/auth';
import { errorHandler } from '../../src/middleware/errorHandler';
import { AuthRequest, UserRole } from '../../src/types';

function createRoleTestApp(simulatedRole?: UserRole) {
  const testApp = express();
  testApp.use((req: AuthRequest, _res, next) => {
    if (simulatedRole) {
      req.user = {
        id: 'test-user-id',
        email: 'role-check@stayease-test.local',
        role: simulatedRole,
      };
    }
    next();
  });

  testApp.get('/customer-or-any', authorize('CUSTOMER', 'OWNER', 'ADMIN'), (_req, res: Response) => {
    res.json({ success: true, scope: 'authenticated' });
  });

  testApp.get('/owner-area', authorize('OWNER', 'ADMIN'), (_req, res: Response) => {
    res.json({ success: true, scope: 'owner' });
  });

  testApp.get('/admin-area', authorize('ADMIN'), (_req, res: Response) => {
    res.json({ success: true, scope: 'admin' });
  });

  testApp.use(errorHandler);
  return testApp;
}

describe('Role-Based Authorization Middleware (No-DB)', () => {
  it('returns 401 when req.user is absent', async () => {
    const res = await request(createRoleTestApp()).get('/owner-area');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks CUSTOMER from owner and admin endpoints with 403', async () => {
    const appAsCustomer = createRoleTestApp('CUSTOMER');

    const ownerRes = await request(appAsCustomer).get('/owner-area');
    expect(ownerRes.status).toBe(403);
    expect(ownerRes.body.success).toBe(false);
    expect(ownerRes.body.message).toContain('OWNER, ADMIN');

    const adminRes = await request(appAsCustomer).get('/admin-area');
    expect(adminRes.status).toBe(403);
    expect(adminRes.body.success).toBe(false);
    expect(adminRes.body.message).toContain('ADMIN');

    const customerRes = await request(appAsCustomer).get('/customer-or-any');
    expect(customerRes.status).toBe(200);
    expect(customerRes.body.scope).toBe('authenticated');
  });

  it('allows OWNER on owner endpoints and blocks OWNER from admin-only endpoints with 403', async () => {
    const appAsOwner = createRoleTestApp('OWNER');

    const ownerRes = await request(appAsOwner).get('/owner-area');
    expect(ownerRes.status).toBe(200);
    expect(ownerRes.body.scope).toBe('owner');

    const adminRes = await request(appAsOwner).get('/admin-area');
    expect(adminRes.status).toBe(403);
    expect(adminRes.body.success).toBe(false);
  });

  it('allows ADMIN on both owner and admin endpoints', async () => {
    const appAsAdmin = createRoleTestApp('ADMIN');

    const ownerRes = await request(appAsAdmin).get('/owner-area');
    expect(ownerRes.status).toBe(200);

    const adminRes = await request(appAsAdmin).get('/admin-area');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.scope).toBe('admin');
  });
});
