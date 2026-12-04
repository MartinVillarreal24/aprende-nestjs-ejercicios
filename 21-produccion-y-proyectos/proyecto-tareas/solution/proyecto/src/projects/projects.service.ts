import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { UsersRepository } from '../auth/users.repository.js';
import type { Database } from '../db/database.js';
import { projectMembers, projects } from '../db/schema.js';
import { MembershipService } from './membership.service.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly users: UsersRepository,
    private readonly membership: MembershipService,
  ) {}

  // Whoever creates a project is its admin; both rows are written together.
  create(userId: number, name: string) {
    return this.db.transaction(async (tx) => {
      const [project] = await tx.insert(projects).values({ name }).returning();
      await tx.insert(projectMembers).values({ projectId: project.id, userId, role: 'admin' });
      return project;
    });
  }

  listMine(userId: number) {
    return this.db
      .select({ id: projects.id, name: projects.name, role: projectMembers.role })
      .from(projectMembers)
      .innerJoin(projects, eq(projects.id, projectMembers.projectId))
      .where(eq(projectMembers.userId, userId))
      .orderBy(projects.id);
  }

  async addMember(userId: number, projectId: number, email: string, role: 'admin' | 'member') {
    await this.membership.requireAdmin(userId, projectId);
    const found = await this.users.findCredentials(email);
    if (!found) throw new NotFoundException('No hay ningún usuario con ese email');
    const [member] = await this.db
      .insert(projectMembers)
      .values({ projectId, userId: found.user.id, role })
      .onConflictDoNothing()
      .returning();
    if (!member) throw new ConflictException('Esa persona ya es miembro del proyecto');
    return { userId: member.userId, email: found.user.email, role: member.role };
  }
}
