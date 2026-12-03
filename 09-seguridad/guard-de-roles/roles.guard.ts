import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  // TODO: read the roles the route asks for (the method's decorator wins over the class's).
  // No roles required: let it through. Otherwise request.user.roles must include at least
  // one of them, or throw ForbiddenException('No tienes el rol necesario').
  canActivate(context: ExecutionContext): boolean {
    return true;
  }
}
