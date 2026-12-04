import { AiModule, AiToolError } from '@nestjs/ai';
import { FakeModel, callTool } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { InventarioTools } from './inventario.tools.js';

describe('herramienta-con-permiso', () => {
  let moduleRef: Awaited<ReturnType<ReturnType<typeof Test.createTestingModule>['compile']>>;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: new FakeModel() } })],
      providers: [InventarioTools],
    }).compile();
  });

  it('ver-existencias la puede usar cualquiera', async () => {
    const resultado = await callTool(moduleRef, 'ver-existencias', { producto: 'helecho' }, { caller: { user: { id: 1 }, scopes: [] } });

    expect(resultado).toEqual({ producto: 'helecho', unidades: 10 });
  });

  it('descontar-existencias rechaza a quien no tiene el permiso', async () => {
    const error = await callTool(
      moduleRef,
      'descontar-existencias',
      { producto: 'helecho', unidades: 2 },
      { caller: { user: { id: 1 }, scopes: ['inventario:leer'] } },
    ).catch((e: unknown) => e);

    expect(error, 'Sin el permiso \'inventario:escribir\' la llamada debería rechazarse con AiToolError.').toBeInstanceOf(AiToolError);
    expect((error as Error).message).toContain('inventario:escribir');
  });

  it('descontar-existencias funciona con el permiso', async () => {
    const resultado = await callTool(
      moduleRef,
      'descontar-existencias',
      { producto: 'helecho', unidades: 2 },
      { caller: { user: { id: 1 }, scopes: ['inventario:escribir'] } },
    ).catch((e: Error) => e.message);

    expect(resultado).toEqual({ producto: 'helecho', unidades: 8 });
  });
});
