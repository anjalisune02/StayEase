import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { assertSafeTestDatabaseUrl } from './dbGuard';

const envTestPath = path.resolve(__dirname, '../../.env.test');
const PLACEHOLDER_TEST_DB_URL =
  'postgresql://stayease_test_user:stayease_test_placeholder@127.0.0.1:5432/stayease_test?schema=public';

// Force test mode before any application module is imported.
process.env.NODE_ENV = 'test';

if (fs.existsSync(envTestPath)) {
  dotenv.config({ path: envTestPath, override: true, quiet: true });
} else if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
} else {
  // Pre-populate DATABASE_URL pointing strictly to stayease_test so src/config/index.ts
  // cannot load the development database URL from backend/.env.
  process.env.DATABASE_URL = PLACEHOLDER_TEST_DB_URL;
}

// Pre-populate test-only configuration so dotenv in src/config/index.ts never overrides
// with development secrets or enables live payment gateways.
process.env.PORT = process.env.PORT || '5099';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
process.env.JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || 'stayease_unit_test_access_secret_key';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'stayease_unit_test_refresh_secret_key';
process.env.JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
process.env.RAZORPAY_KEY_ID = '';
process.env.RAZORPAY_KEY_SECRET = '';
process.env.ENABLE_MOCK_PAYMENTS = 'true';
process.env.GEMINI_API_KEY = '';

assertSafeTestDatabaseUrl(process.env.DATABASE_URL);
