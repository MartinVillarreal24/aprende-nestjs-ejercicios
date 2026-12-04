import { AiModule } from '@nestjs/ai';
import { FakeModel, callTool } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { PedidosTools } from './pedidos.tools.js';

describe('herramienta-del-usuario', () => {
  it('cada persona ve solo sus pedidos', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: new FakeModel() } })],
      providers: [PedidosTools],
    }).compile();

    const deAna = (await callTool(moduleRef, 'mis-pedidos', {}, { caller: { user: { nombre: 'ana' }, scopes: [] } })) as { id: string }[];
    const deLuis = (await callTool(moduleRef, 'mis-pedidos', {}, { caller: { user: { nombre: 'luis' }, scopes: [] } })) as { id: string }[];

    expect(deAna.map((p) => p.id), 'Ana debería ver solo p1 y p3.').toEqual(['p1', 'p3']);
    expect(deLuis.map((p) => p.id), 'Luis debería ver solo p2.').toEqual(['p2']);
  });
});
