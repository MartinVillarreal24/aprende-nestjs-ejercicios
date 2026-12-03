import { RemoteGraphQLDataSource } from '@apollo/gateway';

export class FuenteConUsuario extends RemoteGraphQLDataSource {
  override willSendRequest({ request, context }: Parameters<NonNullable<RemoteGraphQLDataSource['willSendRequest']>>[0]) {
    request.http?.headers.set('x-usuario', context.usuario ?? 'anonimo');
  }
}
