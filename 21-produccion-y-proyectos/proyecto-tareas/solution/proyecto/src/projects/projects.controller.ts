import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { ProjectsService } from './projects.service.js';

const idSchema = z.coerce.number().int().positive();
const createSchema = z.strictObject({ name: z.string().trim().min(1) });
const memberSchema = z.strictObject({
  email: z.email(),
  role: z.enum(['admin', 'member']).default('member'),
});

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createSchema }) body: z.infer<typeof createSchema>) {
    return this.projects.create(user.id, body.name);
  }

  @Get()
  list(@CurrentUser() user: User) {
    return this.projects.listMine(user.id);
  }

  @Post(':projectId/members')
  addMember(
    @CurrentUser() user: User,
    @Param('projectId', { schema: idSchema }) projectId: number,
    @Body({ schema: memberSchema }) body: z.infer<typeof memberSchema>,
  ) {
    return this.projects.addMember(user.id, projectId, body.email, body.role);
  }
}
