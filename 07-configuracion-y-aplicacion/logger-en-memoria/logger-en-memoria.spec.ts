import { Test } from '@nestjs/testing';
import { Logger } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { MemoryLogger } from './memory-logger.js';

describe('logger-en-memoria', () => {
  it('guarda el nivel, el mensaje y el contexto de cada llamada', () => {
    const logger = new MemoryLogger();

    logger.log('uno', 'Pedidos');
    logger.warn('dos', 'Pagos');

    expect(logger.entries, 'Cada llamada debería agregar una entrada { level, message, context }.').toEqual([
      { level: 'log', message: 'uno', context: 'Pedidos' },
      { level: 'warn', message: 'dos', context: 'Pagos' },
    ]);
  });

  it('cubre los seis niveles', () => {
    const logger = new MemoryLogger();

    logger.log('a');
    logger.error('b');
    logger.warn('c');
    logger.debug('d');
    logger.verbose('e');
    logger.fatal('f');

    expect(
      logger.entries.map((entrada) => entrada.level),
      'Los niveles guardados deberían ser, en orden: log, error, warn, debug, verbose, fatal.',
    ).toEqual(['log', 'error', 'warn', 'debug', 'verbose', 'fatal']);
  });

  it('en error() el contexto va después de la traza, y la traza no es el contexto', () => {
    const logger = new MemoryLogger();

    logger.error('falló', undefined, 'Pagos');
    logger.error('falló', 'traza', 'Pagos');
    logger.error('falló');

    expect(logger.entries[0].context, 'error("falló", undefined, "Pagos") debería guardar el contexto "Pagos".').toBe('Pagos');
    expect(logger.entries[1].context, 'error("falló", "traza", "Pagos") debería guardar el contexto "Pagos", el último argumento.').toBe('Pagos');
    expect(logger.entries[2].context, 'Sin argumentos extra, el contexto debería ser undefined.').toBeUndefined();
  });

  it('Nest lo usa para los Logger de tus clases', async () => {
    const memoria = new MemoryLogger();
    await Test.createTestingModule({}).setLogger(memoria).compile();

    new Logger('Pedidos').warn('Stock bajo');

    expect(
      memoria.entries.find((entrada) => entrada.message === 'Stock bajo'),
      'new Logger("Pedidos").warn("Stock bajo") debería terminar en tu MemoryLogger con el contexto "Pedidos".',
    ).toEqual({ level: 'warn', message: 'Stock bajo', context: 'Pedidos' });
  });
});
