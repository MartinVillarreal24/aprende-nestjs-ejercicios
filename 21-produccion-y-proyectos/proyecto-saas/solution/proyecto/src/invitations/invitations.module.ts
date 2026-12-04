import { Module } from '@nestjs/common';
import { LogMailTransport, MailModule } from '@nestjs/mail';
import { OrgsModule } from '../orgs/orgs.module.js';
import { InvitationsController } from './invitations.controller.js';
import { InvitationsService } from './invitations.service.js';
import { Mailer } from './mailer.js';

@Module({
  imports: [
    OrgsModule,
    // Development transport: the message is written to the log. Tests replace it.
    MailModule.forRoot({ transport: new LogMailTransport(), from: 'no-responder@saas.ejemplo.com' }),
  ],
  controllers: [InvitationsController],
  providers: [InvitationsService, Mailer],
})
export class InvitationsModule {}
