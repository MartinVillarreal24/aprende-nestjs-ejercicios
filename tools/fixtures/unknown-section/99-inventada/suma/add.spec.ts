import { expect, it } from 'vitest';
import { add } from './add.js';

it('adds', () => {
  expect(add(2, 3)).toBe(5);
});
