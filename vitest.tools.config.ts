import { defineConfig } from 'vitest/config';

// Tests of the course tooling (the solution checker), not of the exercises.
export default defineConfig({
  test: {
    include: ['tools/**/*.spec.ts'],
    exclude: ['**/node_modules/**', 'tools/fixtures/**'],
    testTimeout: 120_000,
  },
});
