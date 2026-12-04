import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AgregarProductoCommand,
  BuscarProductoQuery,
  CatalogoModule,
  ListarProductosQuery,
} from './catalogo.js';

describe('registrar-manejadores', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [CatalogoModule],
    }).compile();
    await moduleRef.init();
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('agrega y lista productos', async () => {
    await moduleRef.get(CommandBus).execute(new AgregarProductoCommand('lápiz'));
    await moduleRef.get(CommandBus).execute(new AgregarProductoCommand('goma'));

    let lista: string[] = [];
    try {
      lista = await moduleRef.get(QueryBus).execute(new ListarProductosQuery());
    } catch (error) {
      expect.fail(
        `Listar productos falla: ${String(error)}. Un manejador solo funciona si Nest lo ve como proveedor del módulo.`,
      );
    }

    expect(lista, 'La lista debería ser ["lápiz", "goma"].').toEqual([
      'lápiz',
      'goma',
    ]);
  });

  it('busca un producto por texto', async () => {
    await moduleRef.get(CommandBus).execute(new AgregarProductoCommand('lápiz'));

    let encontrado: string | undefined;
    try {
      encontrado = await moduleRef
        .get(QueryBus)
        .execute(new BuscarProductoQuery('láp'));
    } catch (error) {
      expect.fail(
        `Buscar un producto falla: ${String(error)}. Revisa los providers del módulo.`,
      );
    }

    expect(encontrado, 'Buscar "láp" debería devolver "lápiz".').toBe('lápiz');
  });
});
