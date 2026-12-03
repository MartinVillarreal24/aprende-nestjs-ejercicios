import { Controller, Get, Injectable, Module, Scope } from '@nestjs/common';

// Exercise: greet the user named in the `x-usuario` header of the request.
@Injectable({ scope: Scope.REQUEST })
export class SaludoService {
  saludar(): string {
    return 'Hola, anónimo';
  }
}

@Controller('saludo')
export class SaludoController {
  constructor(private readonly saludo: SaludoService) {}

  @Get()
  ver(): string {
    return this.saludo.saludar();
  }
}

@Module({
  controllers: [SaludoController],
  providers: [SaludoService],
})
export class AppModule {}
