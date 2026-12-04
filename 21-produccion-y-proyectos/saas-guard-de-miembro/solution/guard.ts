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

@Injectable()
export class OrgGuard implements CanActivate {
  constructor(
    private readonly memberships: Memberships,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      params: { orgId: string };
      user: { id: number };
      membership?: Membership;
    }>();
    const orgId = Number(request.params.orgId);
    const membership = Number.isInteger(orgId) ? await this.memberships.find(orgId, request.user.id) : undefined;
    // Not a member and "no such organization" look exactly the same from outside.
    if (!membership) throw new NotFoundException('Organización no encontrada');

    const minimo = this.reflector.getAllAndOverride<OrgRole | undefined>('minRole', [context.getHandler(), context.getClass()]);
    if (minimo && rank[membership.role] < rank[minimo]) throw new ForbiddenException('Tu rol no permite esto');

    request.membership = membership;
    return true;
  }
}
