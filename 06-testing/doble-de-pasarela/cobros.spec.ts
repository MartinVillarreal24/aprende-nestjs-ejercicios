import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { CobrosService, PasarelaService } from './cobros.js';

// PasarelaService de verdad lanza un error: sustitúyela por un doble
// (con providers: [{ provide: ..., useValue: ... }] o con overrideProvider)
// y escribe las pruebas de CobrosService (mira cobros.ts).
// Cubre: lo que se envía a la pasarela, el id devuelto, un cobro rechazado
// y un importe que no es mayor que 0 (la pasarela no debe llamarse).
describe('CobrosService', () => {
  it.todo('cobra al cliente y devuelve el id del cobro');
});
