import { Controller, Get, Headers, Module } from '@nestjs/common';

// Nest reads the header for you, whatever the HTTP platform is.
@Controller('saludo')
export class SaludoController {
  @Get()
  saludar(@Headers('x-nombre') nombre?: string) {
    return `Hola, ${nombre ?? 'mundo'}`;
  }
}

@Module({
  controllers: [SaludoController],
})
export class AppModule {}
