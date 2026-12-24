import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    fileParallelism: false,
    testTimeout: 30000,
    setupFiles: ['./src/tests/setupTests.ts'],
    include: ['src/tests/**/*.test.{ts,tsx}'],
  },
});
