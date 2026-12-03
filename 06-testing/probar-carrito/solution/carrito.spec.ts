import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CarritoService, CatalogoService } from './carrito.service.js';

describe('CarritoService', () => {
  let carrito: CarritoService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [CarritoService, CatalogoService],
    }).compile();

    carrito = moduleRef.get(CarritoService);
  });

  it('calcula el total del carrito', () => {
    carrito.agregar('cafe', 2);
    carrito.agregar('galleta', 4);

    expect(carrito.total()).toBe(14);
  });

  it('suma la cantidad al agregar el mismo producto dos veces', () => {
    carrito.agregar('te', 1);
    carrito.agregar('te', 2);

    expect(carrito.total()).toBe(9);
  });

  it('un carrito vacío vale 0', () => {
    expect(carrito.total()).toBe(0);
  });

  it('rechaza un producto que no existe', () => {
    expect(() => carrito.agregar('moto', 1)).toThrow(NotFoundException);
  });

  it('rechaza una cantidad cero o negativa', () => {
    expect(() => carrito.agregar('te', 0)).toThrow(BadRequestException);
    expect(() => carrito.agregar('te', -2)).toThrow(BadRequestException);
  });

  it('rechaza una cantidad con decimales', () => {
    expect(() => carrito.agregar('te', 1.5)).toThrow(BadRequestException);
  });
});
