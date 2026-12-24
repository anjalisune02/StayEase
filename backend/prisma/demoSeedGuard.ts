const BLOCKED_DATABASE_NAMES = new Set(['stayease_db', 'stayease_test']);

/**
 * Fails closed unless the seed has been deliberately pointed at a separate
 * PostgreSQL demo database. This module intentionally never logs the URL.
 */
export function assertSafeDemoSeedEnvironment(environment: NodeJS.ProcessEnv = process.env): void {
  if (environment.STAYEASE_DEMO_SEED !== 'true') {
    throw new Error('Demo seed blocked: set STAYEASE_DEMO_SEED=true to acknowledge this action.');
  }

  const databaseUrl = environment.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('Demo seed blocked: DATABASE_URL is not configured.');
  }

  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error('Demo seed blocked: DATABASE_URL is not a valid URL.');
  }

  if (parsed.protocol !== 'postgresql:' && parsed.protocol !== 'postgres:') {
    throw new Error('Demo seed blocked: the demo database must use PostgreSQL.');
  }

  const databaseName = parsed.pathname.replace(/^\/+/, '').toLowerCase();
  if (BLOCKED_DATABASE_NAMES.has(databaseName)) {
    throw new Error('Demo seed blocked: local and test StayEase databases are never valid targets.');
  }

  if (!databaseName.includes('demo')) {
    throw new Error('Demo seed blocked: DATABASE_URL must target a dedicated database whose name includes "demo".');
  }
}
