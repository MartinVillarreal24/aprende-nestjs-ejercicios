import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { CarritoService, CatalogoService } from './carrito.service.js';

// Monta un módulo de prueba con CarritoService y CatalogoService y escribe
// las pruebas de CarritoService (mira carrito.service.ts). Cubre: el total,
// que agregar dos veces el mismo producto suma, un producto que no existe y
// una cantidad que no es un entero positivo.
describe('CarritoService', () => {
  it.todo('calcula el total del carrito');
});
