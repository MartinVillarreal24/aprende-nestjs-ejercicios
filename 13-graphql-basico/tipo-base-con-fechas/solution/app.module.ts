import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, GraphQLModule, ID, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType({ isAbstract: true })
export abstract class ConFechas {
  @Field(() => ID)
  id: string;

  @Field()
  creadoEn: Date;
}

@ObjectType()
export class Noticia extends ConFechas {
  @Field()
  titulo: string;
}

@ObjectType()
export class Aviso extends ConFechas {
  @Field()
  mensaje: string;
}

@Resolver()
export class PortadaResolver {
  @Query(() => Noticia)
  noticia(): Noticia {
    return { id: 'n1', creadoEn: new Date('2026-03-01T10:00:00Z'), titulo: 'Abre la nueva biblioteca' };
  }

  @Query(() => Aviso)
  aviso(): Aviso {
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
