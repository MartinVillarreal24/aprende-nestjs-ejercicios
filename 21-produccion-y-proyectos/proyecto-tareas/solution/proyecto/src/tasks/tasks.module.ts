import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module.js';
import { TaskEvents } from './task-events.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  imports: [ProjectsModule],
  controllers: [TasksController],
  providers: [TasksService, TaskEvents],
})
export class TasksModule {}
