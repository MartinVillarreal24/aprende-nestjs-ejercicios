import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, PanoramaService } from './app.module.js';

describe('listar-controladores', () => {
  it('lista los controladores marcados con @Publico', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const nombres = app.get(PanoramaService).publicos();
    await app.close();

    expect(
      nombres,
      'publicos() debería devolver ["ayuda", "catalogo"]. Los controladores no salen en getProviders(): hay otro método de DiscoveryService para ellos.',
    ).toEqual(['ayuda', 'catalogo']);
  });
});
