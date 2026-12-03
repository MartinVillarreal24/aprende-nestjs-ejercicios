import { Plugin } from '@nestjs/apollo';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

const MAXIMO = 15;

// Reject every operation whose complexity is greater than MAXIMO:
//  1. in didResolveOperation, compute the complexity with `getComplexity`
//     (package graphql-query-complexity), using the estimators
//     fieldExtensionsEstimator() and simpleEstimator({ defaultComplexity: 1 });
//  2. if it exceeds MAXIMO, throw a GraphQLError with the message
//     `Consulta demasiado compleja: <n>. Máximo permitido: 15`,
//     extensions.code `CONSULTA_COMPLEJA` and HTTP status 400.
@Plugin()
export class ComplejidadPlugin implements ApolloServerPlugin {
  constructor(private readonly schemaHost: GraphQLSchemaHost) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      async didResolveOperation() {},
    };
  }
}
