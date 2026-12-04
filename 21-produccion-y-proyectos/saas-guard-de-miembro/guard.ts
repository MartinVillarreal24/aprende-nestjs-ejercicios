import { CanActivate, ExecutionContext, ForbiddenException, Injectable, NotFoundException, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export type OrgRole = 'owner' | 'admin' | 'member';
export const rank: Record<OrgRole, number> = { member: 1, admin: 2, owner: 3 };

export interface Membership {
  orgId: number;
  userId: number;
  role: OrgRole;
}

// Where memberships come from (a database in the real project).
export abstract class Memberships {
  abstract find(orgId: number, userId: number): Promise<Membership | undefined>;
}

// Use it on a route: @MinRole('admin')
export const MinRole = (role: OrgRole) => SetMetadata('minRole', role);

// Exercise: the guard of every route that starts with /orgs/:orgId.
// - request.params.orgId is text. If it is not a whole number, or the user is not a member
//   of that organization, throw NotFoundException('Organización no encontrada'): the SAME
//   answer as for an organization that does not exist, so the API does not reveal which exist.
// - If the route has @MinRole(role) (on the method or the class; the method wins) and the
//   member's role ranks lower, throw ForbiddenException.
// - Otherwise store the membership in request.membership and let the request through.
@Injectable()
export class OrgGuard implements CanActivate {
  constructor(
    private readonly memberships: Memberships,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    throw new Error('Pendiente: implementa canActivate()');
  }
}
