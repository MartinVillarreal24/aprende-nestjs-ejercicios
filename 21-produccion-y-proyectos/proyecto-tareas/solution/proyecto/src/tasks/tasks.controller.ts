import { Body, Controller, Get, HttpCode, Param, Patch, Post, Query, Sse, UseGuards, type MessageEvent } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { Observable } from 'rxjs';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { ProjectGuard } from '../projects/project.guard.js';
import { TaskEvents } from './task-events.js';
import { TasksService } from './tasks.service.js';

const idSchema = z.coerce.number().int().positive();
const statusSchema = z.enum(['todo', 'in_progress', 'done']);
const assigneeSchema = z.number().int().positive().nullable();
const createSchema = z.strictObject({ title: z.string().trim().min(1), assigneeId: assigneeSchema.optional() });
const updateSchema = z.strictObject({ title: z.string().trim().min(1).optional(), assigneeId: assigneeSchema.optional() });
const moveSchema = z.strictObject({ from: statusSchema, to: statusSchema });
const listSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

@Controller()
export class TasksController {
  constructor(
    private readonly tasks: TasksService,
    private readonly events: TaskEvents,
  ) {}

  @UseGuards(ProjectGuard)
  @Post('projects/:projectId/tasks')
  create(
    @Param('projectId', { schema: idSchema }) projectId: number,
    @Body({ schema: createSchema }) body: z.infer<typeof createSchema>,
  ) {
    return this.tasks.create(projectId, body.title, body.assigneeId);
  }

  @UseGuards(ProjectGuard)
  @Get('projects/:projectId/tasks')
  list(
    @Param('projectId', { schema: idSchema }) projectId: number,
    @Query({ schema: listSchema }) query: z.infer<typeof listSchema>,
  ) {
    return this.tasks.list(projectId, query.limit, query.cursor);
  }

  @UseGuards(ProjectGuard)
  @Sse('projects/:projectId/events')
  stream(@Param('projectId', { schema: idSchema }) projectId: number): Observable<MessageEvent> {
    return this.events.forProject(projectId) as Observable<MessageEvent>;
  }

  @Get('tasks/:id')
  get(@CurrentUser() user: User, @Param('id', { schema: idSchema }) id: number) {
    return this.tasks.get(user.id, id);
  }

  @Patch('tasks/:id')
  update(
    @CurrentUser() user: User,
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updateSchema }) body: z.infer<typeof updateSchema>,
  ) {
    return this.tasks.update(user.id, id, body);
  }

  @HttpCode(200)
  @Post('tasks/:id/status')
  move(
    @CurrentUser() user: User,
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: moveSchema }) body: z.infer<typeof moveSchema>,
  ) {
    return this.tasks.moveStatus(user.id, id, body.from, body.to);
  }
}
