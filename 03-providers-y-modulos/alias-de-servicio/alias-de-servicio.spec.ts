import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AVISOS, CorreoModule, CorreoService } from './correo.js';

describe('alias-de-servicio', () => {
  it('AVISOS devuelve la misma instancia que CorreoService', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [CorreoModule] }).compile();
    const original = moduleRef.get(CorreoService);
    const alias = moduleRef.get<CorreoService>(AVISOS);

    expect(alias, 'AVISOS debería ser el mismo objeto que CorreoService (usa useExisting, no useClass).').toBe(original);
  });

  it('lo que envías por el alias se ve en el servicio original', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [CorreoModule] }).compile();
    moduleRef.get<CorreoService>(AVISOS).enviar('hola');

    expect(moduleRef.get(CorreoService).enviados, 'El servicio original debería haber recibido "hola".').toEqual(['hola']);
  });
});
