import { defineConfig } from 'vitest/config';

// One test run covers every exercise: `npm test -- <exercise-id>` narrows it
// with Vitest's file filter (the id is part of each spec's path).
// `solution/` folders are never run directly; `npm run check:solutions`
// swaps them in on a temporary copy.
export default defineConfig({
  test: {
    include: ['[0-9][0-9]-*/**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/solution/**'],
  },
});
