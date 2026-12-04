import { Plugin } from '@nestjs/apollo';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { fieldExtensionsEstimator, getComplexity, simpleEstimator } from 'graphql-query-complexity';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

// Already written for you: it adds the complexity of each query to the
// response, as `extensions: { complejidad: <n> }`.
@Plugin()
export class MedirComplejidadPlugin implements ApolloServerPlugin {
  constructor(private readonly schemaHost: GraphQLSchemaHost) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    let complejidad = 0;
    return {
      didResolveOperation: async ({ request, document }) => {
        complejidad = getComplexity({
          schema: this.schemaHost.schema,
          operationName: request.operationName,
          query: document,
          variables: request.variables,
          estimators: [fieldExtensionsEstimator(), simpleEstimator({ defaultComplexity: 1 })],
        });
      },
      willSendResponse: async ({ response }) => {
        if (response.body.kind === 'single') {
          response.body.singleResult.extensions = { complejidad };
        }
      },
    };
  }
}
