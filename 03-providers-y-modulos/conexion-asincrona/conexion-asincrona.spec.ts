import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { BaseDeDatosModule, RepositorioService } from './base-de-datos.js';

describe('conexion-asincrona', () => {
  it('RepositorioService recibe la conexión ya abierta', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [BaseDeDatosModule] }).compile();
    const repositorio = moduleRef.get(RepositorioService);

    let resultado: string;
    try {
      resultado = repositorio.contar();
    } catch (error) {
      expect.fail(
        `La conexión llegó sin abrir. Haz la fábrica asíncrona y espera a abrir() con await. Mensaje: ${String(error)}`,
      );
    }

    expect(resultado, 'contar() debería devolver "resultado de SELECT COUNT(*)".').toBe('resultado de SELECT COUNT(*)');
  });
});
