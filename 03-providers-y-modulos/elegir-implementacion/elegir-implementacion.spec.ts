import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { proveedorDeReloj, RelojService } from './reloj.js';

async function obtener(entorno: string): Promise<RelojService> {
  const moduleRef = await Test.createTestingModule({
    providers: [proveedorDeReloj(entorno)],
  }).compile();
  return moduleRef.get(RelojService);
}

describe('elegir-implementacion', () => {
  it('en producción se usa RelojService', async () => {
    const reloj = await obtener('produccion');

    expect(reloj.ahora(), "Con el entorno 'produccion' debería usarse RelojService ('hora real').").toBe('hora real');
  });

  it("en 'pruebas' se usa RelojFijo, pero se pide como RelojService", async () => {
    const reloj = await obtener('pruebas');

    expect(
      reloj.ahora(),
      "Con el entorno 'pruebas' debería usarse RelojFijo ('00:00'), registrado con provide: RelojService y useClass.",
    ).toBe('00:00');
  });
});
