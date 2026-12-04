import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AutenticarGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const req = GqlExecutionContext.create(contexto).getContext().req;
    const nombre = req.headers['x-usuario'];
    if (!nombre) throw new UnauthorizedException('Falta la cabecera x-usuario');
    req.user = { nombre };
    return true;
  }
}
