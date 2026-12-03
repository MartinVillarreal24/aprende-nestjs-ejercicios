import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  saludar(): string {
    return '¡Hola, Nest!';
  }
}
