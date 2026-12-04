import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { CarritoService, CatalogoService } from './carrito.service.js';

// Exercise: build a test module with CarritoService and CatalogoService and
// write the tests for CarritoService (see carrito.service.ts). Cover: the
// total, adding the same product twice adds up, a product that does not
// exist and a quantity that is not a positive integer.
describe('CarritoService', () => {
  it.todo('calcula el total del carrito');
});
