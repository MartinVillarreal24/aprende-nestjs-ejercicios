import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, CatalogoService } from './app.module.js';

describe('descubrir-tareas', () => {
  it('lista los nombres de las clases marcadas con @Tarea', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const nombres = app.get(CatalogoService).nombres();
    await app.close();

    expect(
      nombres,
      'nombres() debería devolver ["correo", "limpieza"]: los valores de @Tarea de los proveedores marcados, ordenados. Usa DiscoveryService.getProviders() y getMetadataByDecorator().',
    ).toEqual(['correo', 'limpieza']);
  });
});
