import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class RolGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const gql = GqlExecutionContext.create(contexto);
    const info = gql.getInfo();
    const exigido = info.parentType.getFields()[info.fieldName].extensions?.rol;
    if (!exigido) return true;
    return gql.getContext().req.headers['x-rol'] === exigido;
  }
}
