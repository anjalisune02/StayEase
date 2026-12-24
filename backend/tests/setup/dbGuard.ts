import fs from 'fs';
import path from 'path';

export const REQUIRED_TEST_DB_NAME = 'stayease_test';
const ALLOWED_LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/**
 * Validates that the active test runtime can only target the local `stayease_test` database.
 * Fails closed without logging connection strings or credentials.
 */
export function assertSafeTestDatabaseUrl(databaseUrl: string | undefined): void {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('Test database guard blocked execution: NODE_ENV must be "test".');
  }

  if (!databaseUrl) {
    throw new Error('Test database guard blocked execution: DATABASE_URL is not configured.');
  }

  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error('Test database guard blocked execution: DATABASE_URL is not a valid URL.');
  }

  if (parsed.protocol !== 'postgresql:' && parsed.protocol !== 'postgres:') {
    throw new Error('Test database guard blocked execution: DATABASE_URL must use PostgreSQL.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_LOCAL_HOSTS.has(hostname)) {
    throw new Error(
      `Test database guard blocked execution: non-local database host "${hostname}" is not permitted in tests.`
    );
  }

  const dbName = parsed.pathname.replace(/^\/+/, '');
  if (dbName !== REQUIRED_TEST_DB_NAME) {
    throw new Error(
      `Test database guard blocked execution: database "${dbName || '(empty)'}" is not permitted. Only "${REQUIRED_TEST_DB_NAME}" is allowed.`
    );
  }
}

/**
 * Returns true only when an explicit test database configuration (.env.test or TEST_DATABASE_URL) exists.
 */
export function isTestDatabaseConfigured(): boolean {
  const envTestPath = path.resolve(__dirname, '../../.env.test');
  return Boolean(process.env.TEST_DATABASE_URL) || fs.existsSync(envTestPath);
}
