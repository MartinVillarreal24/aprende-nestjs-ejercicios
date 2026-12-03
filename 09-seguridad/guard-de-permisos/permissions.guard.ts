import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  // TODO: the route may ask for several permissions and the user needs ALL of them.
  // request.user.permissions is a list of strings. If some are missing throw
  // ForbiddenException(`Te falta el permiso: a, b`) listing the missing ones, in order.
  canActivate(context: ExecutionContext): boolean {
    return true;
  }
}
