import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

export const Permisos = Reflector.createDecorator<string[]>();

@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Exercise: the permissions of the class AND the method add up; X-Permisos (comma separated) must contain all of them
    const requeridos = this.reflector.getAllAndOverride(Permisos, [context.getHandler(), context.getClass()]) ?? [];
    const tiene = (context.switchToHttp().getRequest<Request>().header('x-permisos') ?? '').split(',');

    return requeridos.every((permiso) => tiene.includes(permiso));
  }
}
