import { Controller, Get, Module } from '@nestjs/common';

@Controller('datos')
class DataController {
  @Get()
  datos() {
    return { ok: true };
  }
}

@Module({ controllers: [DataController] })
export class AppModule {}
