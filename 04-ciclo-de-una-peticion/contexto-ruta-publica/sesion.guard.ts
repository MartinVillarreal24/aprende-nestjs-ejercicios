import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

export const Publica = Reflector.createDecorator<void, boolean>({ transform: () => true });

@Injectable()
export class SesionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Exercise: routes (or controllers) marked with @Publica() skip the check
    return Boolean(context.switchToHttp().getRequest<Request>().header('x-usuario'));
  }
}
