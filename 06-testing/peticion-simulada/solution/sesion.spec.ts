import { ContextIdFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { SesionService } from './sesion.service.js';

describe('SesionService', () => {
  async function conCabeceras(headers: Record<string, string>): Promise<SesionService> {
    const moduleRef = await Test.createTestingModule({
      providers: [SesionService],
    }).compile();
    const contextId = ContextIdFactory.create();
    moduleRef.registerRequestByContextId({ headers }, contextId);

    return moduleRef.resolve(SesionService, contextId);
  }

  it('saluda al usuario que indica la cabecera x-usuario', async () => {
    const sesion = await conCabeceras({ 'x-usuario': 'ana' });

    expect(sesion.saludo()).toBe('Hola, ana');
  });

  it('saluda al visitante cuando no hay usuario', async () => {
    const sesion = await conCabeceras({});

    expect(sesion.saludo()).toBe('Hola, visitante');
  });

  it('reconoce a un admin', async () => {
    const sesion = await conCabeceras({ 'x-rol': 'admin' });

    expect(sesion.esAdmin()).toBe(true);
  });

  it('un rol que no es admin, o ninguno, no es admin', async () => {
    expect((await conCabeceras({ 'x-rol': 'lector' })).esAdmin()).toBe(false);
    expect((await conCabeceras({})).esAdmin()).toBe(false);
  });
});
