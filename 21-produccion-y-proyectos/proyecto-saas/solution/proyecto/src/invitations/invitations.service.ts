import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import type { Database } from '../db/database.js';
import { invitations, memberships } from '../db/schema.js';
import { audit } from '../orgs/audit.js';
import { Mailer } from './mailer.js';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class InvitationsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly mailer: Mailer,
  ) {}

  async invite(orgId: number, actorId: number, email: string, role: 'admin' | 'member') {
    const token = randomBytes(32).toString('base64url');
    await this.db.transaction(async (tx) => {
      // Only the hash is stored: a leaked database cannot be used to accept invitations.
      await tx.insert(invitations).values({ orgId, email, role, tokenHash: hash(token) });
      await audit(tx, orgId, actorId, 'invitation.sent', email);
    });
    // After the commit: a slow mail server must not hold the transaction open.
    await this.mailer.send({ to: email, subject: 'Te invitaron a una organización', text: `Token: ${token}` });
  }

  accept(userId: number, email: string, token: string) {
    return this.db.transaction(async (tx) => {
      // Deleting is the check: of two requests with the same token, only one gets the row.
      const [invitation] = await tx
        .delete(invitations)
        .where(and(eq(invitations.tokenHash, hash(token)), eq(invitations.email, email)))
        .returning();
      if (!invitation) throw new NotFoundException('Invitación no válida');
      await tx
        .insert(memberships)
        .values({ orgId: invitation.orgId, userId, role: invitation.role })
        .onConflictDoNothing();
      await audit(tx, invitation.orgId, userId, 'invitation.accepted', email);
      return { orgId: invitation.orgId, role: invitation.role };
    });
  }
}
