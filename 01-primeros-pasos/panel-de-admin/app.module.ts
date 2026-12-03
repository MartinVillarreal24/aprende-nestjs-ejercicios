import { Module } from '@nestjs/common';
import { PanelController } from './admin/panel/panel.controller.js';

@Module({
  controllers: [PanelController],
})
export class AppModule {}
