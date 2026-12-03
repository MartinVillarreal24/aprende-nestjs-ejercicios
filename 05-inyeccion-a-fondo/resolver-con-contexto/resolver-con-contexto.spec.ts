import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, EmisorService } from './app.module.js';

describe('resolver-con-contexto', () => {
  it('los dos primeros recibos son el mismo y el tercero es distinto', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const emisor = moduleRef.get(EmisorService);

    let numeros: number[];
    try {
      numeros = await emisor.emitir();
    } catch (error) {
      expect.fail(
        `emitir() lanzó un error: un proveedor transitorio no se pide con get(). Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }
    await moduleRef.close();

    expect(
      numeros[1],
      'El segundo recibo debería ser el mismo que el primero: pídelos con resolve() y el mismo contextId.',
    ).toBe(numeros[0]);
    expect(
      numeros[2],
      'El tercer recibo debería ser una instancia nueva: pídelo con resolve() sin contextId.',
    ).not.toBe(numeros[0]);
  });
});
