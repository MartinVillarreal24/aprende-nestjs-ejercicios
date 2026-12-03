import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { OrdersController } from './orders.controller.js';

describe('pedido-con-lineas', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [OrdersController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const enviar = (cuerpo: object) =>
    request(app.getHttpServer()).post('/orders').send(cuerpo);

  it('acepta un pedido con líneas válidas', async () => {
    const res = await enviar({
      lineas: [
        { sku: 'A1', cantidad: 2 },
        { sku: 'B7', cantidad: 1 },
      ],
    });

    expect(res.status, 'Un pedido con dos líneas válidas debería dar 201.').toBe(201);
    expect(res.body.lineas, 'La respuesta debería contar 2 líneas.').toBe(2);
  });

  it('rechaza un pedido sin líneas', async () => {
    const res = await enviar({ lineas: [] });

    expect(res.status, 'Un pedido con lineas vacío debería dar 400.').toBe(400);
  });

  it('valida cada línea y dice cuál falla', async () => {
    const res = await enviar({
      lineas: [
        { sku: 'A1', cantidad: 2 },
        { sku: 5, cantidad: 0 },
      ],
    });

    expect(res.status, 'Una línea inválida debería dar 400. Falta @ValidateNested y @Type.').toBe(400);
    expect(res.body.message, 'El mensaje debería incluir "lineas.1.sku must be a string".').toContain('lineas.1.sku must be a string');
    expect(res.body.message, 'El mensaje debería incluir "lineas.1.cantidad must not be less than 1".').toContain(
      'lineas.1.cantidad must not be less than 1',
    );
  });
});
