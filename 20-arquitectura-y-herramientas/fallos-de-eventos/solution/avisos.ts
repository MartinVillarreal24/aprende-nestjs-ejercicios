import { Injectable, Module, type OnModuleInit } from '@nestjs/common';
import {
  CqrsModule,
  EventsHandler,
  type IEventHandler,
  UnhandledExceptionBus,
} from '@nestjs/cqrs';

export class PedidoCreadoEvent {
  constructor(public readonly pedidoId: number) {}
}

// This handler always fails, as a mail server that is down would.
@EventsHandler(PedidoCreadoEvent)
export class AvisarPorCorreoHandler implements IEventHandler<PedidoCreadoEvent> {
  handle(): void {
    throw new Error('el servidor de correo no responde');
  }
}

// Exercise: subscribe to the bus of unhandled exceptions when the module
// starts, and store every failure in `fallos` as "<event class>: <message>".
@Injectable()
export class RegistroDeFallos implements OnModuleInit {
  readonly fallos: string[] = [];

  constructor(private readonly bus: UnhandledExceptionBus) {}

  onModuleInit(): void {
    this.bus.subscribe(({ exception, cause }) => {
      this.fallos.push(`${cause.constructor.name}: ${exception.message}`);
    });
  }
}

@Module({
  imports: [CqrsModule.forRoot()],
  providers: [AvisarPorCorreoHandler, RegistroDeFallos],
})
export class AvisosModule {}
