import { Plugin } from '@nestjs/apollo';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { fieldExtensionsEstimator, getComplexity, simpleEstimator } from 'graphql-query-complexity';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

const MAXIMO = 15;

@Plugin()
export class ComplejidadPlugin implements ApolloServerPlugin {
  constructor(private readonly schemaHost: GraphQLSchemaHost) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      didResolveOperation: async ({ request, document }) => {
        const complejidad = getComplexity({
          schema: this.schemaHost.schema,
          operationName: request.operationName,
          query: document,
          variables: request.variables,
          estimators: [fieldExtensionsEstimator(), simpleEstimator({ defaultComplexity: 1 })],
        });
        if (complejidad > MAXIMO) {
          throw new GraphQLError(`Consulta demasiado compleja: ${complejidad}. Máximo permitido: ${MAXIMO}`, {
            extensions: { code: 'CONSULTA_COMPLEJA', http: { status: 400 } },
          });
        }
      },
    };
  }
}
