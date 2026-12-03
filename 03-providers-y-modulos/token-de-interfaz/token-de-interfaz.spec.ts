import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { NOTIFICADOR, PedidosModule, PedidosService } from './pedidos.js';

describe('token-de-interfaz', () => {
  it('PedidosService recibe un notificador por el token NOTIFICADOR', async () => {
    let servicio: PedidosService;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [PedidosModule] }).compile();
      servicio = moduleRef.get(PedidosService);
    } catch (error) {
      expect.fail(
        `Nest no puede crear PedidosService. Pide la dependencia con @Inject(NOTIFICADOR) y registra el token en el módulo. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    expect(servicio.confirmar(), 'confirmar() debería devolver "[aviso] pedido confirmado".').toBe('[aviso] pedido confirmado');
  });

  it('se puede sustituir el notificador por otro', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [PedidosService, { provide: NOTIFICADOR, useValue: { avisar: (t: string) => `falso: ${t}` } }],
    }).compile();

    expect(
      moduleRef.get(PedidosService).confirmar(),
      'PedidosService debería usar lo que haya bajo el token NOTIFICADOR.',
    ).toBe('falso: pedido confirmado');
  });
});
