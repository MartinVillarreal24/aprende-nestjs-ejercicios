import { type INestApplication } from '@nestjs/common';
import { ResilienceModule } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ProveedorController, ProveedorService } from './proveedor.js';

describe('plazo-por-intento', () => {
  let app: INestApplication;
  let proveedor: ProveedorService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ResilienceModule.forRoot()],
      controllers: [ProveedorController],
      providers: [ProveedorService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    proveedor = app.get(ProveedorService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('responde 504 con código TIMEOUT en cuanto se agota el plazo', async () => {
    const inicio = Date.now();

    const res = await request(app.getHttpServer()).get('/proveedor/stock');

    expect(res.status, 'Con un plazo de 100 ms y un proveedor de 1,5 s, la respuesta debería ser 504. ¿Has añadido @Timeout a stock()?').toBe(504);
    expect(res.body.code).toBe('TIMEOUT');
    expect(Date.now() - inicio, 'La petición debería terminar enseguida, sin esperar al proveedor.').toBeLessThan(1000);
  });

  it('cancela la llamada al proveedor en lugar de dejarla colgada', async () => {
    await request(app.getHttpServer()).get('/proveedor/stock');

    expect(
      proveedor.cancelado,
      'El proveedor debería haber recibido la señal de cancelación. Pide la señal con @Signal() y pásasela a responder().',
    ).toBe(true);
  });
});
