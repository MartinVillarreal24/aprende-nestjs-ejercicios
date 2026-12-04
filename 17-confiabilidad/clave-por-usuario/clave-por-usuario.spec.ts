import { type INestApplication } from '@nestjs/common';
import { IdempotencyModule } from '@nestjs/idempotency';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PedidosController, PedidosService, opcionesIdempotencia } from './pedidos.js';

describe('clave-por-usuario', () => {
  let app: INestApplication;
  let servicio: PedidosService;

  const crear = (usuario: string, clave: string) =>
    request(app.getHttpServer())
      .post('/pedidos')
      .set('Idempotency-Key', clave)
      .set('x-usuario', usuario)
      .send({ usuario, producto: 'libro' });

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [IdempotencyModule.forRoot(opcionesIdempotencia)],
      controllers: [PedidosController],
      providers: [PedidosService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    servicio = app.get(PedidosService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('el mismo usuario repitiendo su clave no duplica el pedido', async () => {
    await crear('ana', 'clave-1');
    await crear('ana', 'clave-1');

    expect(servicio.pedidos).toHaveLength(1);
  });

  it('dos usuarios con la misma clave crean cada uno su pedido', async () => {
    await crear('ana', 'clave-1');
    const luis = await crear('luis', 'clave-1');

    expect(
      servicio.pedidos.map((p) => p.usuario),
      'Ana y Luis eligieron la misma clave, pero son usuarios distintos: cada uno debería tener su pedido. Configura `scope` con la cabecera x-usuario.',
    ).toEqual(['ana', 'luis']);
    expect(luis.headers['idempotent-replayed'], 'La petición de Luis no debería ser una repetición de la de Ana.').toBeUndefined();
  });
});
