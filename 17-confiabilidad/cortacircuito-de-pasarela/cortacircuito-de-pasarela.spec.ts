import { type INestApplication } from '@nestjs/common';
import { ResilienceModule, ResilienceService } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PasarelaController, PasarelaService } from './pasarela.js';

describe('cortacircuito-de-pasarela', () => {
  let app: INestApplication;
  let pasarela: PasarelaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ResilienceModule.forRoot()],
      controllers: [PasarelaController],
      providers: [PasarelaService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    pasarela = app.get(PasarelaService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('las tres primeras llamadas llegan a la pasarela y fallan con 500', async () => {
    for (let i = 1; i <= 3; i++) {
      const res = await request(app.getHttpServer()).get('/pasarela/estado');
      expect(res.status, `La llamada ${i} debería llegar a la pasarela y fallar con 500.`).toBe(500);
    }

    expect(pasarela.llamadas).toBe(3);
  });

  it('a la cuarta, el cortacircuitos está abierto: 503 sin tocar la pasarela', async () => {
    for (let i = 0; i < 3; i++) await request(app.getHttpServer()).get('/pasarela/estado');

    const res = await request(app.getHttpServer()).get('/pasarela/estado');

    expect(res.status, 'Tras 3 fallos de 3 llamadas el circuito debería estar abierto y responder 503. ¿Has añadido @CircuitBreaker?').toBe(503);
    expect(res.body.code).toBe('CIRCUIT_OPEN');
    expect(res.headers['retry-after'], 'Un circuito abierto debería decir cuándo reintentar con la cabecera Retry-After.').toBeDefined();
    expect(pasarela.llamadas, 'Con el circuito abierto no debería llamarse a la pasarela otra vez.').toBe(3);
  });

  it('el cortacircuitos se llama "pasarela" y está abierto', async () => {
    for (let i = 0; i < 3; i++) await request(app.getHttpServer()).get('/pasarela/estado');

    const circuito = app.get(ResilienceService).circuitBreaker('pasarela');

    expect(circuito.state, 'El circuito "pasarela" debería estar open.').toBe('open');
  });
});
