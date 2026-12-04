import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Injectable, Module } from '@nestjs/common';
import { Context, Field, GraphQLModule, ID, ObjectType, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import DataLoader from 'dataloader';

@ObjectType()
export class Usuario {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;
}

@ObjectType()
export class Mensaje {
  @Field()
  texto: string;

  autorId: string;

  @Field(() => Usuario)
  autor?: Usuario;
}

@Injectable()
export class Tienda {
  /** Counts how many times the "database" has been queried */
  consultas = 0;

  private readonly usuarios: Usuario[] = [
    { id: 'u1', nombre: 'Ana' },
    { id: 'u2', nombre: 'Beto' },
  ];

  readonly mensajes: Mensaje[] = [
    { texto: 'Hola', autorId: 'u1' },
    { texto: 'Buenas', autorId: 'u2' },
    { texto: '¿Qué tal?', autorId: 'u1' },
    { texto: 'Bien', autorId: 'u2' },
  ];

  buscarUsuarios(ids: readonly string[]): Array<Usuario | undefined> {
    this.consultas++;
    return ids.map((id) => this.usuarios.find((usuario) => usuario.id === id));
  }
}

export interface Contexto {
  cargadorUsuarios: DataLoader<string, Usuario | undefined>;
}

@Resolver(() => Mensaje)
export class MensajesResolver {
  constructor(private readonly tienda: Tienda) {}

  @Query(() => [Mensaje])
  mensajes(): Mensaje[] {
    return this.tienda.mensajes;
  }

  @ResolveField(() => Usuario)
  autor(@Parent() mensaje: Mensaje, @Context() contexto: Contexto): Promise<Usuario | undefined> {
    return contexto.cargadorUsuarios.load(mensaje.autorId);
  }
}

@Module({
  providers: [Tienda],
  exports: [Tienda],
})
export class TiendaModule {}

@Module({
  imports: [
    TiendaModule,
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [TiendaModule],
      inject: [Tienda],
      useFactory: (tienda: Tienda) => ({
        autoSchemaFile: true,
        context: (): Contexto => ({
          cargadorUsuarios: new DataLoader((ids: readonly string[]) => Promise.resolve(tienda.buscarUsuarios(ids))),
        }),
      }),
    }),
  ],
  providers: [MensajesResolver],
})
export class AppModule {}
