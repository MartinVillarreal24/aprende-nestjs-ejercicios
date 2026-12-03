import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LimitadorService } from './limitador.service.js';

// LimitadorService permite 3 usos por clave cada 60 segundos (mira
// limitador.service.ts). No esperes un minuto de verdad: usa un reloj falso
// (vi.useFakeTimers, vi.setSystemTime, vi.advanceTimersByTime) y recuerda
// restaurar el reloj real al terminar cada prueba.
// Cubre: los tres primeros usos, el cuarto bloqueado, que se libera al pasar
// la ventana (justo a los 60 s, no antes) y que cada clave cuenta aparte.
describe('LimitadorService', () => {
  it.todo('permite los tres primeros usos y bloquea el cuarto');
});
