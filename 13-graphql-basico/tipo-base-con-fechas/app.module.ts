import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, GraphQLModule, ID, ObjectType, Query, Resolver } from '@nestjs/graphql';

// Exercise: `id` and `creadoEn` are repeated in every type; share them through an abstract base type
export class ConFechas {
  id: string;
  creadoEn: Date;
}

@ObjectType()
export class Noticia {
  @Field()
  titulo: string;
}

@ObjectType()
export class Aviso {
  @Field()
  mensaje: string;
}

@Resolver()
export class PortadaResolver {
  @Query(() => Noticia)
  noticia(): Noticia & ConFechas {
    return { id: 'n1', creadoEn: new Date('2026-03-01T10:00:00Z'), titulo: 'Abre la nueva biblioteca' };
  }

  @Query(() => Aviso)
  aviso(): Aviso & ConFechas {
    return { id: 'a1', creadoEn: new Date('2026-03-02T08:30:00Z'), mensaje: 'Cerrado el lunes' };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [PortadaResolver],
})
export class AppModule {}
