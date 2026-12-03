import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AvisosModule, AvisosService } from './avisos.js';

@Injectable()
class PedidosService {
  constructor(readonly avisos: AvisosService) {}
}

@Module({ imports: [AvisosModule.register({ prefijo: '[pedidos]' })], providers: [PedidosService], exports: [PedidosService] })
class PedidosModule {}

@Injectable()
class EnviosService {
  constructor(readonly avisos: AvisosService) {}
}

@Module({ imports: [AvisosModule.register({ prefijo: '[envíos]' })], providers: [EnviosService], exports: [EnviosService] })
class EnviosModule {}

describe('modulo-con-register', () => {
  it('cada módulo que importa register recibe sus propias opciones', async () => {
    let pedidos: PedidosService;
    let envios: EnviosService;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [PedidosModule, EnviosModule] }).compile();
      pedidos = moduleRef.select(PedidosModule).get(PedidosService);
      envios = moduleRef.select(EnviosModule).get(EnviosService);
    } catch (error) {
      expect.fail(
        `AvisosModule.register no entrega AvisosService. Devuelve providers y exports en el módulo dinámico. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    expect(pedidos.avisos.avisar('nuevo'), 'PedidosModule debería recibir el prefijo "[pedidos]".').toBe('[pedidos] nuevo');
    expect(envios.avisos.avisar('nuevo'), 'EnviosModule debería recibir el prefijo "[envíos]".').toBe('[envíos] nuevo');
  });
});
