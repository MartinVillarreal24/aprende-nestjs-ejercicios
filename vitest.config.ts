import { defineConfig } from 'vitest/config';

// One test run covers every exercise: `npm test -- <exercise-id>` narrows it
// with Vitest's file filter (the id is part of each spec's path).
// `solution/` folders are never run directly; `npm run check:solutions`
// swaps them in on a temporary copy.
export default defineConfig({
  test: {
    // Only the exercise's own spec (<section>/<id>/<id>.spec.ts): in section 21
    // the learner generates a whole Nest project inside the exercise folder,
    // and that project's own tests are not part of the exercise.
    include: ['[0-9][0-9]-*/*/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/solution/**'],
    // Generous limits: a Nest app boots slowly on a busy or modest machine, and
    // a learner's test must not fail just because the computer is slow.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
