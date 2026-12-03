import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, FabricaService } from './app.module.js';

describe('crear-bajo-demanda', () => {
  it('el informe creado recibe su SaludoService', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const fabrica = moduleRef.get(FabricaService);

    const informe = await fabrica.crearInforme();
    await moduleRef.close();

    expect(
      () => informe.titulo(),
      'informe.titulo() falla porque el informe no recibió su SaludoService. Créalo con moduleRef.create(), que inyecta las dependencias.',
    ).not.toThrow();
    expect(informe.titulo(), 'titulo() debería devolver "Hola, informe".').toBe(
      'Hola, informe',
    );
  });
});
