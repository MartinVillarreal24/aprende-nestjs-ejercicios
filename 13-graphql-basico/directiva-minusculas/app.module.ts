import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';
import { minusculasTransformer } from './minusculas.directive.js';

const typeDefs = `
  directive @minusculas on FIELD_DEFINITION

  type Usuario {
    login: String! @minusculas
    nombre: String!
  }

  type Query {
    usuario: Usuario!
  }
`;

@Resolver()
export class UsuariosResolver {
  @Query('usuario')
  usuario() {
    return { login: 'MARTA_R', nombre: 'Marta RUIZ' };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      typeDefs,
      transformSchema: (schema) => minusculasTransformer(schema, 'minusculas'),
    }),
  ],
  providers: [UsuariosResolver],
})
export class AppModule {}
