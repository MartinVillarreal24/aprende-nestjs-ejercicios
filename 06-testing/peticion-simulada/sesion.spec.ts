import { ContextIdFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { SesionService } from './sesion.service.js';

// SesionService lee las cabeceras de la petición actual (REQUEST). En una
// prueba no hay petición: regístrala con registerRequestByContextId y obtén
// el servicio con resolve y el mismo contextId.
// Cubre: el saludo con usuario, el saludo sin usuario, un admin y un rol que
// no es admin (o sin rol).
describe('SesionService', () => {
  it.todo('saluda al usuario que indica la cabecera x-usuario');
});
