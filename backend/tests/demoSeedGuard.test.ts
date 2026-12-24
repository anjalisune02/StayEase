import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { assertSafeDemoSeedEnvironment } from '../prisma/demoSeedGuard';

const demoEnvironment = {
  STAYEASE_DEMO_SEED: 'true',
  DATABASE_URL: 'postgresql://demo_user:demo_password@localhost:5432/stayease_demo?schema=public',
};

describe('demo seed guard', () => {
  it('accepts an explicitly acknowledged dedicated demo database', () => {
    expect(() => assertSafeDemoSeedEnvironment(demoEnvironment)).not.toThrow();
  });

  it.each(['stayease_db', 'stayease_test', 'stayease_production'])('rejects unsafe database %s', (databaseName) => {
    expect(() => assertSafeDemoSeedEnvironment({
      ...demoEnvironment,
      DATABASE_URL: `postgresql://demo_user:demo_password@localhost:5432/${databaseName}`,
    })).toThrow(/Demo seed blocked/);
  });

  it('requires the explicit acknowledgement flag', () => {
    expect(() => assertSafeDemoSeedEnvironment({ DATABASE_URL: demoEnvironment.DATABASE_URL })).toThrow(/STAYEASE_DEMO_SEED=true/);
  });

  it('uses no-op upserts and deterministic lookups instead of destructive seed operations', () => {
    const seedSource = fs.readFileSync(path.resolve(__dirname, '../prisma/demo.seed.ts'), 'utf8');

    expect(seedSource).toContain('prisma.user.upsert');
    expect(seedSource).toContain('prisma.hotel.upsert');
    expect(seedSource).toContain('prisma.booking.upsert');
    expect(seedSource).not.toMatch(/prisma\.[a-zA-Z]+\.deleteMany\s*\(/);
    expect(seedSource).not.toMatch(/prisma\.[a-zA-Z]+\.delete\s*\(/);
  });
});
