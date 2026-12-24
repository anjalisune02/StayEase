import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function requireProductionEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Configuration error: environment variable "${name}" is required in production mode.`
    );
  }
  return value;
}

const databaseUrl = isProduction
  ? requireProductionEnv('DATABASE_URL')
  : process.env.DATABASE_URL?.trim() || '';

const jwtAccessSecret = isProduction
  ? requireProductionEnv('JWT_ACCESS_SECRET')
  : process.env.JWT_ACCESS_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const jwtRefreshSecret = isProduction
  ? requireProductionEnv('JWT_REFRESH_SECRET')
  : process.env.JWT_REFRESH_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const enableMockPayments =
  !isProduction && process.env.ENABLE_MOCK_PAYMENTS === 'true';
const razorpayKeyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
const razorpayConfigured = Boolean(razorpayKeyId && razorpayKeySecret);

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  databaseUrl,

  jwt: {
    accessSecret: jwtAccessSecret,
    refreshSecret: jwtRefreshSecret,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  razorpay: {
    keyId: razorpayKeyId,
    keySecret: razorpayKeySecret,
    isConfigured: razorpayConfigured,
    enableMock: enableMockPayments,
    isMock: enableMockPayments && !razorpayConfigured,
  },

  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
  },

  pricing: {
    taxRate: 0.12, // 12% GST
    serviceFeeRate: 0.05, // 5% platform fee
  },
};
