import { Module } from '@nestjs/common';
import { Clock } from '../clock.js';
import { ResourcesController } from './resources.controller.js';
import { ResourcesService } from './resources.service.js';

@Module({
  controllers: [ResourcesController],
  providers: [ResourcesService, Clock],
  exports: [ResourcesService, Clock],
})
export class ResourcesModule {}
