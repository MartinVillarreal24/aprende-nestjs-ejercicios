import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { projectMembers } from '../db/schema.js';

export type ProjectRole = 'admin' | 'member';

@Injectable()
export class MembershipService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  // Not a member is a 404: the API does not confirm that the project exists.
  async roleOf(userId: number, projectId: number): Promise<ProjectRole> {
    const [row] = await this.db
      .select({ role: projectMembers.role })
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
    if (!row) throw new NotFoundException('Proyecto no encontrado');
    return row.role;
  }

  async requireAdmin(userId: number, projectId: number) {
    if ((await this.roleOf(userId, projectId)) !== 'admin') {
      throw new ForbiddenException('Solo un administrador puede hacer esto');
    }
  }
}
