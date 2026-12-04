import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LimitadorService } from './limitador.service.js';

// Exercise: LimitadorService allows 3 uses per key every 60 seconds (see
// limitador.service.ts). Do not wait a real minute: use a fake clock
// (vi.useFakeTimers, vi.setSystemTime, vi.advanceTimersByTime) and remember
// to restore the real clock after each test.
// Cover: the first three uses, the fourth one blocked, the key being released
// once the window passes (exactly at 60 s, not before) and each key counting
// separately.
describe('LimitadorService', () => {
  it.todo('permite los tres primeros usos y bloquea el cuarto');
});
