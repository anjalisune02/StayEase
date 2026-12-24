import { describe, it, expect } from 'vitest';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../src/utils/jwt';

describe('JWT Security and Tokens', () => {
  const samplePayload = {
    userId: 'user-uuid-1234',
    email: 'traveler@stayease.com',
    role: 'CUSTOMER',
  };

  it('should generate and verify valid access tokens', () => {
    const token = generateAccessToken(samplePayload);
    expect(typeof token).toBe('string');

    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(samplePayload.userId);
    expect(decoded.email).toBe(samplePayload.email);
    expect(decoded.role).toBe(samplePayload.role);
  });

  it('should generate and verify valid refresh tokens', () => {
    const refreshToken = generateRefreshToken(samplePayload);
    expect(typeof refreshToken).toBe('string');

    const decoded = verifyRefreshToken(refreshToken);
    expect(decoded.userId).toBe(samplePayload.userId);
    expect(decoded.email).toBe(samplePayload.email);
  });
});
