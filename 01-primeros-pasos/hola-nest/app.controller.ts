import { Controller, Get } from '@nestjs/common';

// Exercise: make GET / respond with the text ¡Hola, Nest!
@Controller()
export class AppController {
  @Get()
  saludar(): string {
    return 'Hello, world';
  }
}
