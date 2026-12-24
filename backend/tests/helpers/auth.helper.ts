import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/utils/prisma';
import { generateAccessToken, TokenPayload } from '../../src/utils/jwt';
import { UserRole } from '../../src/types';
import { apiRequest } from './api.helper';
import { assertSafeTestDatabaseConnection, trackTestUserId } from './db.helper';

export const TEST_EMAIL_DOMAIN = 'stayease-test.local';
export const DEFAULT_TEST_PASSWORD = 'TestUserPass!2026';

export interface TestUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phoneNumber?: string;
}

/**
 * Generates an isolated, unique test user payload using the `@stayease-test.local` domain.
 */
export function buildTestUserPayload(overrides: Partial<TestUserInput> = {}): TestUserInput {
  const suffix = crypto.randomBytes(4).toString('hex');
  return {
    name: overrides.name ?? `Test User ${suffix}`,
    email: overrides.email ?? `user.${suffix}@${TEST_EMAIL_DOMAIN}`,
    password: overrides.password ?? DEFAULT_TEST_PASSWORD,
    role: overrides.role ?? 'CUSTOMER',
    phoneNumber: overrides.phoneNumber ?? '+91 90000 00000',
  };
}

/**
 * Issues a signed access token for unit or middleware tests without touching the database.
 */
export function buildAccessToken(payload: TokenPayload): string {
  return generateAccessToken(payload);
}

/**
 * Issues an already-expired access token signed with the active test secret.
 */
export function buildExpiredAccessToken(payload: TokenPayload): string {
  const secret = process.env.JWT_ACCESS_SECRET || 'stayease_unit_test_access_secret_key';
  return jwt.sign(payload, secret, { expiresIn: '-10s' });
}

/**
 * Issues an access token signed with an untrusted secret for negative auth testing.
 */
export function buildUntrustedAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, 'untrusted_wrong_signing_secret', { expiresIn: '15m' });
}

/**
 * Creates a persisted user directly in the isolated `stayease_test` database and registers it for cleanup.
 */
export async function createPersistedTestUser(
  role: UserRole = 'CUSTOMER',
  overrides: Partial<TestUserInput> & { isSuspended?: boolean } = {}
) {
  await assertSafeTestDatabaseConnection();

  const payload = buildTestUserPayload({ ...overrides, role });
  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const user = await prisma.user.create({
    data: {
      email: payload.email.toLowerCase(),
      password: hashedPassword,
      name: payload.name,
      role,
      phoneNumber: payload.phoneNumber,
      isSuspended: overrides.isSuspended ?? false,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      phoneNumber: true,
      isSuspended: true,
    },
  });

  trackTestUserId(user.id);

  return {
    user,
    password: payload.password,
    accessToken: generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    }),
  };
}

/**
 * Registers a customer through `/api/auth/register` and tracks the created user for cleanup.
 */
export async function registerCustomerViaApi(overrides: Partial<TestUserInput> = {}) {
  await assertSafeTestDatabaseConnection();

  const payload = buildTestUserPayload({ ...overrides, role: 'CUSTOMER' });
  const response = await apiRequest().post('/api/auth/register').send(payload);

  const createdUserId: string | undefined = response.body?.data?.user?.id;
  if (createdUserId) {
    trackTestUserId(createdUserId);
  }

  return { payload, response };
}

/**
 * Logs in via `/api/auth/login` and returns the full Supertest response.
 */
export async function loginViaApi(email: string, password: string) {
  await assertSafeTestDatabaseConnection();
  return apiRequest().post('/api/auth/login').send({ email, password });
}
