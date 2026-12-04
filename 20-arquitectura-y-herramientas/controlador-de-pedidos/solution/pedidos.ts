import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  Command,
  CommandBus,
  CommandHandler,
  CqrsModule,
  type ICommandHandler,
  type IQueryHandler,
  Query,
  QueryBus,
  QueryHandler,
} from '@nestjs/cqrs';

export interface Pedido {
  id: number;
  cliente: string;
}

@Injectable()
export class PedidosStore {
  readonly pedidos = new Map<number, Pedido>();
  siguiente = 1;
}

export class CrearPedidoCommand extends Command<Pedido> {
  constructor(public readonly cliente: string) {
    super();
  }
}

export class ObtenerPedidoQuery extends Query<Pedido | undefined> {
  constructor(public readonly id: number) {
    super();
  }
}

@CommandHandler(CrearPedidoCommand)
export class CrearPedidoHandler implements ICommandHandler<CrearPedidoCommand> {
  constructor(private readonly store: PedidosStore) {}

  async execute(comando: CrearPedidoCommand): Promise<Pedido> {
    const pedido = { id: this.store.siguiente++, cliente: comando.cliente };
    this.store.pedidos.set(pedido.id, pedido);
    return pedido;
  }
}

@QueryHandler(ObtenerPedidoQuery)
export class ObtenerPedidoHandler implements IQueryHandler<ObtenerPedidoQuery> {
  constructor(private readonly store: PedidosStore) {}

  async execute(consulta: ObtenerPedidoQuery): Promise<Pedido | undefined> {
    return this.store.pedidos.get(consulta.id);
  }
}

// Exercise: write the routes of this controller. It must not touch
// PedidosStore: it sends commands and queries through the buses.
//   POST /pedidos        body { "cliente": "Ana" }  -> the created order
//   GET  /pedidos/:id    -> the order, or 404 if there is none
@Controller('pedidos')
export class PedidosController {
  constructor(
    private readonly comandos: CommandBus,
    private readonly consultas: QueryBus,
  ) {}

  @Post()
  crear(@Body() datos: { cliente: string }): Promise<Pedido> {
    return this.comandos.execute(new CrearPedidoCommand(datos.cliente));
  }

  @Get(':id')
  async obtener(@Param('id', ParseIntPipe) id: number): Promise<Pedido> {
    const pedido = await this.consultas.execute(new ObtenerPedidoQuery(id));
    if (!pedido) throw new NotFoundException(`No existe el pedido ${id}`);
    return pedido;
  }
}

@Module({
  imports: [CqrsModule.forRoot()],
  controllers: [PedidosController],
  providers: [PedidosStore, CrearPedidoHandler, ObtenerPedidoHandler],
})
export class PedidosModule {}
