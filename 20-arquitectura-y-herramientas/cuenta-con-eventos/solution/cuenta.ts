import { Module } from '@nestjs/common';
import {
  AggregateRoot,
  CqrsModule,
  EventsHandler,
  type IEventHandler,
} from '@nestjs/cqrs';

export class DepositoHechoEvent {
  constructor(public readonly cantidad: number) {}
}

export class RetiroHechoEvent {
  constructor(public readonly cantidad: number) {}
}

// Exercise: both methods must record what happened by applying an event
// (this.apply(...)). `retirar` also refuses to take out more than the
// balance: it throws Error('Saldo insuficiente') and applies nothing.
export class Cuenta extends AggregateRoot {
  saldo = 0;

  depositar(cantidad: number): void {
    this.saldo += cantidad;
    this.apply(new DepositoHechoEvent(cantidad));
  }

  retirar(cantidad: number): void {
    if (cantidad > this.saldo) {
      throw new Error('Saldo insuficiente');
    }
    this.saldo -= cantidad;
    this.apply(new RetiroHechoEvent(cantidad));
  }
}

// The side effects live in handlers, which only run when the events are
// published (commit).
export const diario: string[] = [];

@EventsHandler(DepositoHechoEvent)
export class AnotarDepositoHandler implements IEventHandler<DepositoHechoEvent> {
  handle(evento: DepositoHechoEvent): void {
    diario.push(`deposito:${evento.cantidad}`);
  }
}

@EventsHandler(RetiroHechoEvent)
export class AnotarRetiroHandler implements IEventHandler<RetiroHechoEvent> {
  handle(evento: RetiroHechoEvent): void {
    diario.push(`retiro:${evento.cantidad}`);
  }
}

@Module({
  imports: [CqrsModule.forRoot()],
  providers: [AnotarDepositoHandler, AnotarRetiroHandler],
})
export class CuentaModule {}
