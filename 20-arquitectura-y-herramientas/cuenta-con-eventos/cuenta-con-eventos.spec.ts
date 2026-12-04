import { EventPublisher } from '@nestjs/cqrs';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Cuenta, CuentaModule, diario } from './cuenta.js';

describe('cuenta-con-eventos', () => {
  let moduleRef: TestingModule;
  let cuenta: Cuenta;

  beforeEach(async () => {
    diario.length = 0;
    moduleRef = await Test.createTestingModule({
      imports: [CuentaModule],
    }).compile();
    await moduleRef.init();
    cuenta = moduleRef.get(EventPublisher).mergeObjectContext(new Cuenta());
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('los eventos esperan al commit y luego llegan a sus manejadores', () => {
    cuenta.depositar(50);
    cuenta.retirar(20);

    expect(
      diario,
      'Antes de commit() no debe haberse publicado nada: apply() solo apunta el evento.',
    ).toEqual([]);
    expect(
      cuenta.getUncommittedEvents().length,
      'depositar() y retirar() deberían dejar dos eventos pendientes con this.apply(...).',
    ).toBe(2);

    cuenta.commit();

    expect(
      diario,
      'Tras commit() los manejadores deberían anotar "deposito:50" y "retiro:20", en ese orden.',
    ).toEqual(['deposito:50', 'retiro:20']);
  });

  it('el saldo refleja los movimientos', () => {
    cuenta.depositar(50);
    cuenta.retirar(20);

    expect(cuenta.saldo, 'Tras depositar 50 y retirar 20, el saldo es 30.').toBe(
      30,
    );
  });

  it('no deja retirar más de lo que hay y no publica nada', () => {
    cuenta.depositar(10);

    expect(
      () => cuenta.retirar(25),
      'Retirar 25 con 10 de saldo debería lanzar Error("Saldo insuficiente").',
    ).toThrow('Saldo insuficiente');
    cuenta.commit();

    expect(
      diario,
      'El retiro rechazado no debe producir ningún evento: solo "deposito:10".',
    ).toEqual(['deposito:10']);
    expect(cuenta.saldo, 'El saldo no cambia si el retiro se rechaza.').toBe(10);
  });
});
