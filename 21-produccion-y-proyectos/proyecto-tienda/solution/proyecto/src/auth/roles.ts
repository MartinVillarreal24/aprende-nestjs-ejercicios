import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { User } from './users.repository.js';

export const Roles = (...roles: User['role'][]) => SetMetadata('roles', roles);

// Add it with @UseGuards(RolesGuard) on a controller: it runs after the
// global authentication guard, so `request.user` is already there.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<User['role'][] | undefined>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;
    const { user } = context.switchToHttp().getRequest<{ user?: User }>();
    if (!user || !required.includes(user.role)) {
      throw new ForbiddenException('No tienes permiso para esto');
    }
    return true;
  }
}
