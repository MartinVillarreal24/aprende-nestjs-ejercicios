import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('dependencia-opcional', () => {
  it('la aplicación arranca aunque AuditoriaService no esté registrado', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: Nest no encuentra AuditoriaService. Marca esa dependencia como opcional. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/pedidos/confirmar');
    await app.close();

    expect(res.text, 'GET /pedidos/confirmar debería devolver "confirmado" aunque no haya auditoría.').toBe('confirmado');
  });

  it('si AuditoriaService sí está registrado, se usa', async () => {
    const { AuditoriaService, PedidosService } = await import('./app.module.js');
    const anotaciones: string[] = [];
    const moduleRef = await Test.createTestingModule({
      providers: [
        PedidosService,
        { provide: AuditoriaService, useValue: { anotar: (texto: string) => anotaciones.push(texto) } },
      ],
    }).compile();

    moduleRef.get(PedidosService).confirmar();

    expect(anotaciones, 'Con AuditoriaService registrado, confirmar() debería anotar "pedido confirmado".').toEqual([
      'pedido confirmado',
    ]);
  });
});
