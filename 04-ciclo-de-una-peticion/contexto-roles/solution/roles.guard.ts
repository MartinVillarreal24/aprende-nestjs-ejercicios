import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

export const Roles = Reflector.createDecorator<string[]>();

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requeridos = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!requeridos) {
      return true;
    }
    const rol = context.switchToHttp().getRequest<Request>().header('x-rol') ?? '';

    return requeridos.includes(rol);
  }
}
