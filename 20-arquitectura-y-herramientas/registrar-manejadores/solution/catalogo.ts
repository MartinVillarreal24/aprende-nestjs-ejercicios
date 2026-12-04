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
export class CatalogoStore {
  readonly productos: string[] = [];
}

export class AgregarProductoCommand extends Command<void> {
  constructor(public readonly nombre: string) {
    super();
  }
}

export class ListarProductosQuery extends Query<string[]> {}

export class BuscarProductoQuery extends Query<string | undefined> {
  constructor(public readonly texto: string) {
    super();
  }
}

@CommandHandler(AgregarProductoCommand)
export class AgregarProductoHandler
  implements ICommandHandler<AgregarProductoCommand>
{
  constructor(private readonly store: CatalogoStore) {}

  async execute(comando: AgregarProductoCommand): Promise<void> {
    this.store.productos.push(comando.nombre);
  }
}

@QueryHandler(ListarProductosQuery)
export class ListarProductosHandler
  implements IQueryHandler<ListarProductosQuery>
{
  constructor(private readonly store: CatalogoStore) {}

  async execute(): Promise<string[]> {
    return [...this.store.productos];
  }
}

@QueryHandler(BuscarProductoQuery)
export class BuscarProductoHandler
  implements IQueryHandler<BuscarProductoQuery>
{
  constructor(private readonly store: CatalogoStore) {}

  async execute(consulta: BuscarProductoQuery): Promise<string | undefined> {
    return this.store.productos.find((nombre) =>
      nombre.includes(consulta.texto),
    );
  }
}

// Exercise: the three handlers above are correct, but the application
// does not use some of them. Fix the module.
@Module({
  imports: [CqrsModule.forRoot()],
  providers: [
    CatalogoStore,
    AgregarProductoHandler,
    ListarProductosHandler,
    BuscarProductoHandler,
  ],
})
export class CatalogoModule {}
