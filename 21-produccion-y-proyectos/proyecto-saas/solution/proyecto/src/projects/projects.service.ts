import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { projects } from '../db/schema.js';
import { audit } from '../orgs/audit.js';

@Injectable()
export class ProjectsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  // Every query repeats the organization: the guard checked who you are,
  // the WHERE clause is what keeps another tenant's rows out.
  list(orgId: number) {
    return this.db.select().from(projects).where(eq(projects.orgId, orgId)).orderBy(projects.id);
  }

  async create(orgId: number, name: string) {
    const [project] = await this.db.insert(projects).values({ orgId, name }).returning();
    return project;
  }

  async get(orgId: number, id: number) {
    const [project] = await this.db.select().from(projects).where(and(eq(projects.orgId, orgId), eq(projects.id, id)));
    if (!project) throw new NotFoundException('Proyecto no encontrado');
    return project;
  }

  remove(orgId: number, actorId: number, id: number) {
    return this.db.transaction(async (tx) => {
      const [project] = await tx
        .delete(projects)
        .where(and(eq(projects.orgId, orgId), eq(projects.id, id)))
        .returning();
      if (!project) throw new NotFoundException('Proyecto no encontrado');
      await audit(tx, orgId, actorId, 'project.deleted', project.name);
    });
  }
}
