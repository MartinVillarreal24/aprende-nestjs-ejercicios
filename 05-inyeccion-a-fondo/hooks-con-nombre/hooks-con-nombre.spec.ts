import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppModule, eventos } from './app.module.js';

describe('hooks-con-nombre', () => {
  beforeEach(() => {
    eventos.length = 0;
  });

  it('los cuatro hooks se ejecutan en orden', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    await app.close();

    expect(
      eventos,
      'Deberían ejecutarse, en este orden: init, bootstrap, destroy, shutdown. Nest solo llama a los métodos cuyo nombre es exactamente el del hook: revisa mayúsculas y minúsculas.',
    ).toEqual(['init', 'bootstrap', 'destroy', 'shutdown']);
  });
});
