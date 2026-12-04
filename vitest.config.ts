import { defineConfig } from 'vitest/config';

// One test run covers every exercise: `npm test -- <exercise-id>` narrows it
// with Vitest's file filter (the id is part of each spec's path).
// `solution/` folders are never run directly; `npm run check:solutions`
// swaps them in on a temporary copy.
export default defineConfig({
  test: {
    include: ['[0-9][0-9]-*/**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/solution/**'],
    // Generous limits: a Nest app boots slowly on a busy or modest machine, and
    // a learner's test must not fail just because the computer is slow.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
