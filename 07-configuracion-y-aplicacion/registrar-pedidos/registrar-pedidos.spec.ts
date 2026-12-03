import { Test } from '@nestjs/testing';
import type { LoggerService } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { OrdersService } from './orders.service.js';

describe('registrar-pedidos', () => {
  let llamadas: Array<{ nivel: string; args: unknown[] }>;
  let servicio: OrdersService;

  beforeEach(async () => {
    llamadas = [];
    const registrar = (nivel: string) => (...args: unknown[]) => {
      llamadas.push({ nivel, args });
    };
    const falso: LoggerService = {
      log: registrar('log'),
      warn: registrar('warn'),
      error: registrar('error'),
      debug: registrar('debug'),
      verbose: registrar('verbose'),
      fatal: registrar('fatal'),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [OrdersService],
    })
      .setLogger(falso)
      .compile();
    servicio = moduleRef.get(OrdersService);
  });

  it('registra cada pedido con nivel log y sus datos', () => {
    servicio.crear(7, 250);

    const registro = llamadas.find((llamada) => llamada.args[0] === 'Pedido creado');
    expect(registro, 'crear() debería registrar el mensaje "Pedido creado".').toBeDefined();
    expect(registro?.nivel, '"Pedido creado" debería registrarse con el nivel log.').toBe('log');
    expect(registro?.args[1], 'Después del mensaje deberían ir los datos { id, total }.').toEqual({ id: 7, total: 250 });
  });

  it('usa el nombre de la clase como contexto', () => {
    servicio.crear(7, 250);

    const registro = llamadas.find((llamada) => llamada.args[0] === 'Pedido creado');
    expect(registro?.args.at(-1), 'El contexto (último argumento) debería ser "OrdersService". Crea el Logger con OrdersService.name.').toBe('OrdersService');
  });

  it('un pedido de más de 1000 también genera un aviso', () => {
    servicio.crear(8, 1500);

    const aviso = llamadas.find((llamada) => llamada.nivel === 'warn');
    expect(aviso?.args[0], 'Un pedido de 1500 debería registrar "Pedido grande" con nivel warn.').toBe('Pedido grande');
  });

  it('un pedido pequeño no genera aviso', () => {
    servicio.crear(9, 1000);

    expect(
      llamadas.some((llamada) => llamada.nivel === 'warn'),
      'Un pedido de exactamente 1000 no es "grande": no debería haber avisos.',
    ).toBe(false);
  });
});
