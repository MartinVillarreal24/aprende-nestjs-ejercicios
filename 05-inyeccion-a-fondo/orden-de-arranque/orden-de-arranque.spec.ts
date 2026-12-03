import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, RepositorioService } from './app.module.js';

describe('orden-de-arranque', () => {
  it('la conexión ya está abierta cuando el repositorio se inicia', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const repositorio = app.get(RepositorioService);
    await app.close();

    expect(
      repositorio.conexionAlIniciar,
      'En su onModuleInit, RepositorioService debería encontrar la conexión ya abierta. onApplicationBootstrap llega demasiado tarde: abre la conexión en un hook que se ejecute antes.',
    ).toBe(true);
  });
});
