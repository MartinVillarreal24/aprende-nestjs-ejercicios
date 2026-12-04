import { Body, Controller, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { MinRole, OrgGuard } from '../orgs/org.guard.js';
import { InvitationsService } from './invitations.service.js';

const inviteSchema = z.strictObject({ email: z.email(), role: z.enum(['admin', 'member']) });
const acceptSchema = z.strictObject({ token: z.string().min(1) });

@Controller()
export class InvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @UseGuards(OrgGuard)
  @MinRole('admin')
  @HttpCode(202)
  @Post('orgs/:orgId/invitations')
  async invite(
    @CurrentUser() user: User,
    @Param('orgId', ParseIntPipe) orgId: number,
    @Body({ schema: inviteSchema }) body: z.infer<typeof inviteSchema>,
  ) {
    await this.invitations.invite(orgId, user.id, body.email, body.role);
  }

  @HttpCode(200)
  @Post('invitations/accept')
  accept(@CurrentUser() user: User, @Body({ schema: acceptSchema }) body: z.infer<typeof acceptSchema>) {
    return this.invitations.accept(user.id, user.email, body.token);
  }
}
