import {
  Controller,
  Get,
  Inject,
  Injectable,
  Module,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';

// Greet the user named in the `x-usuario` header of the request.
@Injectable({ scope: Scope.REQUEST })
export class SaludoService {
  constructor(@Inject(REQUEST) private readonly peticion: Request) {}

  saludar(): string {
    return `Hola, ${this.peticion.header('x-usuario') ?? 'anónimo'}`;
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
