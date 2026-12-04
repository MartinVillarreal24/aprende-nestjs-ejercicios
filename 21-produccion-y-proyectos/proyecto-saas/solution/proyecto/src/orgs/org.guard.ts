import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, NotFoundException, SetMetadata } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Reflector } from '@nestjs/core';
import { and, eq } from 'drizzle-orm';
import type { User } from '../auth/users.repository.js';
import type { Database } from '../db/database.js';
import { memberships } from '../db/schema.js';

export type OrgRole = 'owner' | 'admin' | 'member';
export const rank: Record<OrgRole, number> = { member: 1, admin: 2, owner: 3 };

export interface Membership {
  orgId: number;
  userId: number;
  role: OrgRole;
}

export const MinRole = (role: OrgRole) => SetMetadata('minRole', role);

// Put it on every controller whose routes start with /orgs/:orgId.
@Injectable()
export class OrgGuard implements CanActivate {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{ params: { orgId: string }; user: User; membership?: Membership }>();
    const orgId = Number(request.params.orgId);
    const [membership] = Number.isInteger(orgId)
      ? await this.db
          .select()
          .from(memberships)
          .where(and(eq(memberships.orgId, orgId), eq(memberships.userId, request.user.id)))
      : [];
    // Not a member: the same 404 as an organization that does not exist.
    if (!membership) throw new NotFoundException('Organización no encontrada');

    const min = this.reflector.getAllAndOverride<OrgRole | undefined>('minRole', [context.getHandler(), context.getClass()]);
    if (min && rank[membership.role] < rank[min]) throw new ForbiddenException('Tu rol no permite esto');

    request.membership = membership;
    return true;
  }
}

export const CurrentMembership = createParamDecorator(
  (_: unknown, context: ExecutionContext): Membership => context.switchToHttp().getRequest().membership,
);
