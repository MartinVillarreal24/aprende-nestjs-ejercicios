import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ClaveApiGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const clave = req.header('x-api-key');
    if (!clave) {
      throw new UnauthorizedException('Falta la cabecera X-Api-Key');
    }
    return clave === 'secreta';
  }
}
