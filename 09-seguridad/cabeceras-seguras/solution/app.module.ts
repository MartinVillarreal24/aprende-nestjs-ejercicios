import { Controller, Get, Module } from '@nestjs/common';

@Controller()
class HomeController {
  @Get()
  home() {
    return 'hola';
  }
}

@Module({ controllers: [HomeController] })
export class AppModule {}
