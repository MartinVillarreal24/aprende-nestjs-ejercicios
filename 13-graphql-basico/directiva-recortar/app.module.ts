import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';
import { recortarTransformer } from './recortar.directive.js';

const typeDefs = `
  directive @recortar(max: Int!) on FIELD_DEFINITION

  type Noticia {
    titular: String! @recortar(max: 12)
    resumen: String! @recortar(max: 30)
    autor: String!
  }

  type Query {
    noticia: Noticia!
  }
`;

@Resolver()
export class NoticiasResolver {
  @Query('noticia')
  noticia() {
    return {
      titular: 'Abre la nueva biblioteca del barrio',
      resumen: 'Tras dos años de obras, la biblioteca abrirá sus puertas el lunes.',
      autor: 'Redacción',
    };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      typeDefs,
      transformSchema: (schema) => recortarTransformer(schema, 'recortar'),
    }),
  ],
  providers: [NoticiasResolver],
})
export class AppModule {}
