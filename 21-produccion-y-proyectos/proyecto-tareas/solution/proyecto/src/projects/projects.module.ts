import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { MembershipService } from './membership.service.js';
import { ProjectGuard } from './project.guard.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

@Module({
  imports: [AuthModule],
  controllers: [ProjectsController],
  providers: [MembershipService, ProjectGuard, ProjectsService],
  exports: [MembershipService, ProjectGuard],
})
export class ProjectsModule {}
