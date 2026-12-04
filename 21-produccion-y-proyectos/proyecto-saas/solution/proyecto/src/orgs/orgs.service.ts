import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, sql } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { auditEvents, memberships, organizations, users } from '../db/schema.js';
import { audit } from './audit.js';
import type { OrgRole } from './org.guard.js';

@Injectable()
export class OrgsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  create(userId: number, name: string) {
    return this.db.transaction(async (tx) => {
      const [org] = await tx.insert(organizations).values({ name }).returning();
      await tx.insert(memberships).values({ orgId: org.id, userId, role: 'owner' });
      await audit(tx, org.id, userId, 'org.created', name);
      return org;
    });
  }

  listMine(userId: number) {
    return this.db
      .select({ id: organizations.id, name: organizations.name, role: memberships.role })
      .from(memberships)
      .innerJoin(organizations, eq(organizations.id, memberships.orgId))
      .where(eq(memberships.userId, userId))
      .orderBy(organizations.id);
  }

  members(orgId: number) {
    return this.db
      .select({ userId: memberships.userId, email: users.email, role: memberships.role })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(memberships.orgId, orgId))
      .orderBy(memberships.userId);
  }

  changeRole(orgId: number, actorId: number, userId: number, role: OrgRole) {
    return this.db.transaction(async (tx) => {
      const owners = sql`(SELECT count(*) FROM memberships WHERE org_id = ${orgId} AND role = 'owner')`;
      // One statement decides: an owner can only change role while another owner remains.
      const [row] = await tx
        .update(memberships)
        .set({ role })
        .where(
          and(
            eq(memberships.orgId, orgId),
            eq(memberships.userId, userId),
            sql`NOT (${memberships.role} = 'owner' AND ${owners} <= 1)`,
          ),
        )
        .returning();
      if (!row) {
        const [exists] = await tx
          .select()
          .from(memberships)
          .where(and(eq(memberships.orgId, orgId), eq(memberships.userId, userId)));
        if (!exists) throw new NotFoundException('Esa persona no es miembro');
        throw new ConflictException('La organización necesita al menos un propietario');
      }
      await audit(tx, orgId, actorId, 'member.role_changed', `${userId} -> ${role}`);
      return row;
    });
  }

  auditLog(orgId: number) {
    return this.db.select().from(auditEvents).where(eq(auditEvents.orgId, orgId)).orderBy(auditEvents.id);
  }
}
