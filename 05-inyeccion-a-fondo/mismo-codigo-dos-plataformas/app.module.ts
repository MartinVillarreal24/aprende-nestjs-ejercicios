import { Controller, Get, Module, Req } from '@nestjs/common';

// Exercise: this controller only works on Express. Make it work on Fastify too.
@Controller('saludo')
export class SaludoController {
  @Get()
  saludar(@Req() peticion: { header(nombre: string): string | undefined }) {
    return `Hola, ${peticion.header('x-nombre') ?? 'mundo'}`;
  }
}

@Module({
  controllers: [SaludoController],
})
export class AppModule {}
