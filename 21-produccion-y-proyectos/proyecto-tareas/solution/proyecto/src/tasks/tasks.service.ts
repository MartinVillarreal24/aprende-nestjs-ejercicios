import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, gt, or } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { tasks } from '../db/schema.js';
import { MembershipService } from '../projects/membership.service.js';
import { TaskEvents } from './task-events.js';

export type Status = 'todo' | 'in_progress' | 'done';

function encodeCursor(createdAt: number, id: number) {
  return Buffer.from(`${createdAt}:${id}`).toString('base64url');
}

function decodeCursor(cursor: string) {
  const [createdAt, id] = Buffer.from(cursor, 'base64url').toString().split(':').map(Number);
  if (!Number.isInteger(createdAt) || !Number.isInteger(id)) throw new BadRequestException('Cursor no válido');
  return { createdAt, id };
}

@Injectable()
export class TasksService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly membership: MembershipService,
    private readonly events: TaskEvents,
  ) {}

  async create(projectId: number, title: string, assigneeId?: number | null) {
    try {
      const [task] = await this.db
        .insert(tasks)
        .values({ projectId, title, assigneeId: assigneeId ?? null, createdAt: Date.now() })
        .returning();
      this.events.emit({ projectId, type: 'task.created', task });
      return task;
    } catch (error) {
      rethrowAssigneeError(error);
    }
  }

  // Keyset pagination: "the rows after this one", not "skip N rows".
  // A row inserted meanwhile never shifts the pages, and the index answers it.
  async list(projectId: number, limit: number, cursor?: string) {
    const after = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.projectId, projectId),
          after
            ? or(gt(tasks.createdAt, after.createdAt), and(eq(tasks.createdAt, after.createdAt), gt(tasks.id, after.id)))
            : undefined,
        ),
      )
      .orderBy(asc(tasks.createdAt), asc(tasks.id))
      .limit(limit + 1);
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    return { items, nextCursor: rows.length > limit && last ? encodeCursor(last.createdAt, last.id) : null };
  }

  async get(userId: number, id: number) {
    return (await this.load(userId, id)).task;
  }

  async update(userId: number, id: number, changes: { title?: string; assigneeId?: number | null }) {
    const { task, role } = await this.load(userId, id);
    this.requireAdminOrAssignee(role, task.assigneeId, userId);
    if (Object.keys(changes).length === 0) return task;
    try {
      const [updated] = await this.db.update(tasks).set(changes).where(eq(tasks.id, id)).returning();
      this.events.emit({ projectId: task.projectId, type: 'task.updated', task: updated });
      return updated;
    } catch (error) {
      rethrowAssigneeError(error);
    }
  }

  async moveStatus(userId: number, id: number, from: Status, to: Status) {
    const { task, role } = await this.load(userId, id);
    this.requireAdminOrAssignee(role, task.assigneeId, userId);
    // Conditional update: it only applies if the task still has the status the client saw.
    const [updated] = await this.db
      .update(tasks)
      .set({ status: to })
      .where(and(eq(tasks.id, id), eq(tasks.status, from)))
      .returning();
    if (!updated) throw new ConflictException('La tarea cambió mientras la mirabas: vuelve a cargarla');
    this.events.emit({ projectId: task.projectId, type: 'task.updated', task: updated });
    return updated;
  }

  // A task of a project you do not belong to does not exist for you.
  private async load(userId: number, id: number) {
    const [task] = await this.db.select().from(tasks).where(eq(tasks.id, id));
    if (!task) throw new NotFoundException('Tarea no encontrada');
    const role = await this.membership.roleOf(userId, task.projectId).catch(() => {
      throw new NotFoundException('Tarea no encontrada');
    });
    return { task, role };
  }

  private requireAdminOrAssignee(role: string, assigneeId: number | null, userId: number) {
    if (role !== 'admin' && assigneeId !== userId) {
      throw new ForbiddenException('Solo un administrador o la persona asignada puede cambiarla');
    }
  }
}

// Only the error we expect becomes a 400; any other database error stays a 500.
function rethrowAssigneeError(error: unknown): never {
  const cause = (error as { cause?: { extendedCode?: string } }).cause;
  if (cause?.extendedCode === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    throw new BadRequestException('La persona asignada no es miembro del proyecto');
  }
  throw error;
}
