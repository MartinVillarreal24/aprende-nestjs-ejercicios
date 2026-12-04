import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ConsultarSaldoQuery,
  CuentaModule,
  DepositarCommand,
} from './cuenta.js';

// A missing handler decorator makes the bus throw; say what to check instead.
async function conPista<T>(accion: Promise<T>, pista: string): Promise<T> {
  try {
    return await accion;
  } catch (error) {
    return expect.fail(`${String(error).split('\n')[0]} ${pista}`);
  }
}

describe('saldo-con-cqrs', () => {
  let moduleRef: TestingModule;
  let comandos: CommandBus;
  let consultas: QueryBus;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [CuentaModule],
    }).compile();
    await moduleRef.init();
    comandos = moduleRef.get(CommandBus);
    consultas = moduleRef.get(QueryBus);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('depositar suma al saldo y devuelve el saldo nuevo', async () => {
    const pista = '¿Pusiste @CommandHandler(DepositarCommand) en DepositarHandler?';
    const primero = await conPista(comandos.execute(new DepositarCommand('ana', 50)), pista);
    const segundo = await conPista(comandos.execute(new DepositarCommand('ana', 25)), pista);

    expect(
      primero,
      'El primer depósito de 50 debería devolver 50. ¿Pusiste @CommandHandler(DepositarCommand) en DepositarHandler?',
    ).toBe(50);
    expect(segundo, 'El segundo depósito de 25 debería devolver 75.').toBe(75);
  });

  it('la consulta devuelve el saldo y 0 si la cuenta no existe', async () => {
    await conPista(
      comandos.execute(new DepositarCommand('ana', 40)),
      '¿Pusiste @CommandHandler(DepositarCommand) en DepositarHandler?',
    );
    const pista = '¿Pusiste @QueryHandler(ConsultarSaldoQuery) en ConsultarSaldoHandler?';

    expect(
      await conPista(consultas.execute(new ConsultarSaldoQuery('ana')), pista),
      'ConsultarSaldoQuery("ana") debería devolver 40. ¿Pusiste @QueryHandler(ConsultarSaldoQuery)?',
    ).toBe(40);
    expect(
      await conPista(consultas.execute(new ConsultarSaldoQuery('luis')), pista),
      'Una cuenta que no existe tiene saldo 0.',
    ).toBe(0);
  });

  it('rechaza cantidades que no son positivas', async () => {
    await expect(
      comandos.execute(new DepositarCommand('ana', 0)),
      'Depositar 0 debería lanzar Error("La cantidad debe ser positiva").',
    ).rejects.toThrow('La cantidad debe ser positiva');
    await expect(
      comandos.execute(new DepositarCommand('ana', -5)),
    ).rejects.toThrow('La cantidad debe ser positiva');
  });
});
