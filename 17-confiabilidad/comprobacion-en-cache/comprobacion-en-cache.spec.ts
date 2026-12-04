import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ExternoIndicador, SaludController, ServicioExterno } from './servicio-externo.js';

describe('comprobacion-en-cache', () => {
  let app: INestApplication;
  let servicio: ServicioExterno;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [SaludController],
      providers: [ServicioExterno, ExternoIndicador],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    servicio = app.get(ServicioExterno);
  });

  afterEach(async () => {
    await app.close();
  });

  it('varias sondas seguidas llaman una sola vez al servicio', async () => {
    for (let i = 0; i < 4; i++) await request(app.getHttpServer()).get('/salud/externo');

    expect(servicio.llamadas, 'Cuatro sondas en 300 ms deberían costar una sola llamada al servicio. ¿Usas cacheFor?').toBe(1);
  });

  it('las respuestas repetidas lo avisan con cachedResponse', async () => {
    await request(app.getHttpServer()).get('/salud/externo');
    const segunda = await request(app.getHttpServer()).get('/salud/externo');

    expect(segunda.body.info.externo.cachedResponse, 'La segunda respuesta debería marcarse con cachedResponse: true.').toBe(true);
  });

  it('pasado el tiempo de caché, se vuelve a comprobar', async () => {
    await request(app.getHttpServer()).get('/salud/externo');
    await new Promise((resolver) => setTimeout(resolver, 400));
    await request(app.getHttpServer()).get('/salud/externo');

    expect(servicio.llamadas, 'Tras 400 ms la caché de 300 ms ha caducado: debería haber una segunda llamada.').toBe(2);
  });
});
