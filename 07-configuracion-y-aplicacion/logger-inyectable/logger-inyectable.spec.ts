import { Test } from '@nestjs/testing';
import { Injectable, Module } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AppLogger, LoggerModule } from './app-logger.js';

@Injectable()
class PedidosService {
  constructor(readonly logger: AppLogger) {
    this.logger.setContext('PedidosService');
  }
}

@Injectable()
class PagosService {
  constructor(readonly logger: AppLogger) {
    this.logger.setContext('PagosService');
  }
}

@Module({
  imports: [LoggerModule],
  providers: [PedidosService, PagosService],
})
class NegocioModule {}

const crear = async () => {
  try {
    const moduleRef = await Test.createTestingModule({ imports: [NegocioModule] }).compile();
    return {
      pedidos: await moduleRef.resolve(PedidosService),
      pagos: await moduleRef.resolve(PagosService),
    };
  } catch (error) {
    const primera = String((error as Error).message).split('\n')[0];
    return expect.fail(`No se pudo inyectar AppLogger. Nest dice: ${primera}`);
  }
};

describe('logger-inyectable', () => {
  it('otros módulos pueden inyectar AppLogger', async () => {
    const { pedidos } = await crear();

    expect(pedidos.logger, 'PedidosService debería recibir un AppLogger.').toBeInstanceOf(AppLogger);
  });

  it('cada clase recibe su propia instancia', async () => {
    const { pedidos, pagos } = await crear();

    expect(
      pedidos.logger === pagos.logger,
      'PedidosService y PagosService no deberían compartir el mismo logger. Usa el alcance transitorio (Scope.TRANSIENT).',
    ).toBe(false);
  });

  it('cada logger conserva su propio contexto', async () => {
    const { pedidos, pagos } = await crear();
    const contexto = (logger: AppLogger) => (logger as unknown as { context?: string }).context;

    expect(contexto(pedidos.logger), 'El contexto de PedidosService debería ser "PedidosService".').toBe('PedidosService');
    expect(contexto(pagos.logger), 'El contexto de PagosService debería ser "PagosService".').toBe('PagosService');
  });
});
