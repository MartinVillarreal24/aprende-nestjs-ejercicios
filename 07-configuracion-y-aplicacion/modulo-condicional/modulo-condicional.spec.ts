import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('modulo-condicional', () => {
  let app: INestApplication | undefined;

  // ConditionalModule.registerWhen() reads the variable when app.module.ts is
  // evaluated, so each test sets the variable and then loads the file afresh.
  const arrancar = async (valor?: string) => {
    vi.resetModules();
    if (valor === undefined) delete process.env.ENABLE_EXTRAS;
    else process.env.ENABLE_EXTRAS = valor;
    const { AppModule } = await import('./app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  };

  afterEach(async () => {
    delete process.env.ENABLE_EXTRAS;
    await app?.close();
    app = undefined;
  });

  it('con ENABLE_EXTRAS=false la ruta /extras no existe', async () => {
    await arrancar('false');

    const res = await request(app!.getHttpServer()).get('/extras');

    expect(res.status, 'Con ENABLE_EXTRAS=false, GET /extras debería dar 404: ExtrasModule no debe cargarse.').toBe(404);
  });

  it('con ENABLE_EXTRAS=true la ruta /extras responde', async () => {
    await arrancar('true');

    const res = await request(app!.getHttpServer()).get('/extras');

    expect(res.status, 'Con ENABLE_EXTRAS=true, GET /extras debería responder 200.').toBe(200);
  });

  it('sin la variable el módulo se carga', async () => {
    await arrancar();

    const res = await request(app!.getHttpServer()).get('/extras');

    expect(res.status, 'Sin ENABLE_EXTRAS, ExtrasModule debería cargarse y GET /extras responder 200.').toBe(200);
  });
});
