import { type INestApplication } from '@nestjs/common';
import { ResilienceModule } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EnviosController, TransportistaService } from './envios.js';

describe('reintentar-cotizacion', () => {
  let app: INestApplication;
  let transportista: TransportistaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      // Waits of 5 ms between attempts keep the test fast.
      imports: [ResilienceModule.forRoot({ defaults: { retry: { backoff: { delay: 5, jitter: 'none' } } } })],
      controllers: [EnviosController],
      providers: [TransportistaService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    transportista = app.get(TransportistaService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /envios/cotizar se recupera de tres fallos seguidos', async () => {
    transportista.fallosPendientes = 3;

    const res = await request(app.getHttpServer()).get('/envios/cotizar');

    expect(res.status, 'Con 3 fallos y 4 intentos, la cuarta llamada debería salir bien (200). ¿Has añadido @Retry a cotizar()?').toBe(200);
    expect(res.body).toEqual({ precio: 12 });
    expect(transportista.llamadas, 'El transportista debería haber recibido 4 llamadas: 3 fallidas y 1 buena.').toBe(4);
  });

  it('se rinde tras 4 intentos en total, ni uno más', async () => {
    transportista.fallosPendientes = Infinity;

    const res = await request(app.getHttpServer()).get('/envios/cotizar');

    expect(res.status, 'Si el transportista nunca responde, la petición debería acabar en 500.').toBe(500);
    expect(transportista.llamadas, 'El transportista debería recibir exactamente 4 llamadas (@Retry cuenta el primer intento).').toBe(4);
  });

  it('un 404 no se reintenta: repetirlo no lo arreglaría', async () => {
    const res = await request(app.getHttpServer()).get('/envios/destino-desconocido');

    expect(res.status).toBe(404);
    expect(transportista.llamadas, 'Un error 4xx es culpa de la petición: no debería reintentarse. Deja esa ruta sin @Retry.').toBe(1);
  });
});
