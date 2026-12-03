import { RemoteGraphQLDataSource } from '@apollo/gateway';

// The gateway builds one data source per subgraph. Make this one pass the
// current user to the subgraph in the `x-usuario` header: the value is in
// `context.usuario` (use 'anonimo' when it is missing).
export class FuenteConUsuario extends RemoteGraphQLDataSource {
  override willSendRequest(_opciones: Parameters<NonNullable<RemoteGraphQLDataSource['willSendRequest']>>[0]) {
    // TODO
  }
}
