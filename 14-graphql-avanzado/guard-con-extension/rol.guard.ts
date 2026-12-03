import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

// The query handlers carry `@Extensions({ rol: '...' })`. In `canActivate`:
//  - get the GraphQL info with GqlExecutionContext.create(contexto).getInfo();
//  - read the extension of the field being resolved:
//    info.parentType.getFields()[info.fieldName].extensions?.rol;
//  - allow the request when there is no `rol` extension, or when the `x-rol`
//    header of the request equals it (the request is in getContext().req).
@Injectable()
export class RolGuard implements CanActivate {
  canActivate(_contexto: ExecutionContext): boolean {
    return true;
  }
}
