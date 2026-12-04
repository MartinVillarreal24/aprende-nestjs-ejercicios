import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './db/database.js';
import { InvitationsModule } from './invitations/invitations.module.js';
import { OrgsModule } from './orgs/orgs.module.js';
import { ProjectsModule } from './projects/projects.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, OrgsModule, ProjectsModule, InvitationsModule],
})
export class AppModule {}
