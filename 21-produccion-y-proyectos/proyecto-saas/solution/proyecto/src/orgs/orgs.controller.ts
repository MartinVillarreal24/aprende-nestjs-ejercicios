import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { MinRole, OrgGuard } from './org.guard.js';
import { OrgsService } from './orgs.service.js';

const createSchema = z.strictObject({ name: z.string().min(1) });
const roleSchema = z.strictObject({ role: z.enum(['owner', 'admin', 'member']) });

@Controller('orgs')
export class OrgsController {
  constructor(private readonly orgs: OrgsService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createSchema }) body: z.infer<typeof createSchema>) {
    return this.orgs.create(user.id, body.name);
  }

  @Get()
  listMine(@CurrentUser() user: User) {
    return this.orgs.listMine(user.id);
  }

  @UseGuards(OrgGuard)
  @Get(':orgId/members')
  members(@Param('orgId', ParseIntPipe) orgId: number) {
    return this.orgs.members(orgId);
  }

  @UseGuards(OrgGuard)
  @MinRole('owner')
  @Patch(':orgId/members/:userId')
  changeRole(
    @CurrentUser() user: User,
    @Param('orgId', ParseIntPipe) orgId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Body({ schema: roleSchema }) body: z.infer<typeof roleSchema>,
  ) {
    return this.orgs.changeRole(orgId, user.id, userId, body.role);
  }

  @UseGuards(OrgGuard)
  @MinRole('admin')
  @Get(':orgId/audit')
  audit(@Param('orgId', ParseIntPipe) orgId: number) {
    return this.orgs.auditLog(orgId);
  }
}
