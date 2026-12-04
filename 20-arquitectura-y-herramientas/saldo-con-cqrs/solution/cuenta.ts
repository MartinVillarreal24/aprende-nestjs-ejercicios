import { Injectable, Module } from '@nestjs/common';
import {
  Command,
  CommandHandler,
  CqrsModule,
  type ICommandHandler,
  type IQueryHandler,
  Query,
  QueryHandler,
} from '@nestjs/cqrs';

@Injectable()
export class CuentasStore {
  readonly saldos = new Map<string, number>();
}

export class DepositarCommand extends Command<number> {
  constructor(
    public readonly cuenta: string,
    public readonly cantidad: number,
  ) {
    super();
  }
}

export class ConsultarSaldoQuery extends Query<number> {
  constructor(public readonly cuenta: string) {
    super();
  }
}

// Exercise: turn this class into the handler of DepositarCommand. It adds the
// amount to the account balance (a new account starts at 0) and returns the
// new balance. An amount that is not positive throws
// Error('La cantidad debe ser positiva').
@CommandHandler(DepositarCommand)
export class DepositarHandler implements ICommandHandler<DepositarCommand> {
  constructor(private readonly store: CuentasStore) {}

  async execute(comando: DepositarCommand): Promise<number> {
    if (comando.cantidad <= 0) {
      throw new Error('La cantidad debe ser positiva');
    }
    const saldo = (this.store.saldos.get(comando.cuenta) ?? 0) + comando.cantidad;
    this.store.saldos.set(comando.cuenta, saldo);
    return saldo;
  }
}

// Exercise: turn this class into the handler of ConsultarSaldoQuery. It
// returns the balance of the account (0 if it does not exist).
@QueryHandler(ConsultarSaldoQuery)
export class ConsultarSaldoHandler
  implements IQueryHandler<ConsultarSaldoQuery>
{
  constructor(private readonly store: CuentasStore) {}

  async execute(consulta: ConsultarSaldoQuery): Promise<number> {
    return this.store.saldos.get(consulta.cuenta) ?? 0;
  }
}

@Module({
  imports: [CqrsModule.forRoot()],
  providers: [CuentasStore, DepositarHandler, ConsultarSaldoHandler],
})
export class CuentaModule {}
