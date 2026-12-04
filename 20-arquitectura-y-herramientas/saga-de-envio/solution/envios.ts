import { Injectable, Module } from '@nestjs/common';
import {
  Command,
  CommandHandler,
  CqrsModule,
  type ICommand,
  type ICommandHandler,
  type IEvent,
  ofType,
  Saga,
} from '@nestjs/cqrs';
import { map, type Observable } from 'rxjs';

export class PedidoPagadoEvent {
  constructor(public readonly pedidoId: number) {}
}

export class EnviarPedidoCommand extends Command<void> {
  constructor(public readonly pedidoId: number) {
    super();
  }
}

export const enviados: number[] = [];

@CommandHandler(EnviarPedidoCommand)
export class EnviarPedidoHandler implements ICommandHandler<EnviarPedidoCommand> {
  async execute(comando: EnviarPedidoCommand): Promise<void> {
    enviados.push(comando.pedidoId);
  }
}

// Exercise: when an order is paid, ship it. Turn `enviar` into a saga that
// reacts to PedidoPagadoEvent and emits an EnviarPedidoCommand with the same
// pedidoId.
@Injectable()
export class EnvioSagas {
  @Saga()
  enviar = (eventos$: Observable<IEvent>): Observable<ICommand> =>
    eventos$.pipe(
      ofType(PedidoPagadoEvent),
      map((evento) => new EnviarPedidoCommand(evento.pedidoId)),
    );
}

@Module({
  imports: [CqrsModule.forRoot()],
  providers: [EnviarPedidoHandler, EnvioSagas],
})
export class EnviosModule {}
