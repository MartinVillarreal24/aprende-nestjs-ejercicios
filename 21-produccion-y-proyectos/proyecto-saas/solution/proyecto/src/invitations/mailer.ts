import { Injectable } from '@nestjs/common';
import { Mailer as PackageMailer } from '@nestjs/mail';

// A thin wrapper over @nestjs/mail (section 11): the transport is configured in
// InvitationsModule, and tests replace it with an in-memory one.
@Injectable()
export class Mailer {
  constructor(private readonly mail: PackageMailer) {}

  send(message: { to: string; subject: string; text: string }) {
    return this.mail.send(message);
  }
}
