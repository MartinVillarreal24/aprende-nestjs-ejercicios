import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { MinRole, OrgGuard } from '../orgs/org.guard.js';
import { ProjectsService } from './projects.service.js';

const createSchema = z.strictObject({ name: z.string().min(1) });

@UseGuards(OrgGuard)
@Controller('orgs/:orgId/projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@Param('orgId', ParseIntPipe) orgId: number) {
    return this.projects.list(orgId);
  }

  @Post()
  create(@Param('orgId', ParseIntPipe) orgId: number, @Body({ schema: createSchema }) body: z.infer<typeof createSchema>) {
    return this.projects.create(orgId, body.name);
  }

  @Get(':id')
  get(@Param('orgId', ParseIntPipe) orgId: number, @Param('id', ParseIntPipe) id: number) {
    return this.projects.get(orgId, id);
  }

  @MinRole('admin')
  @HttpCode(204)
  @Delete(':id')
  async remove(@CurrentUser() user: User, @Param('orgId', ParseIntPipe) orgId: number, @Param('id', ParseIntPipe) id: number) {
    await this.projects.remove(orgId, user.id, id);
  }
}
