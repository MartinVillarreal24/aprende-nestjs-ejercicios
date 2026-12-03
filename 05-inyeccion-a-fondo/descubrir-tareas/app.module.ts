import { Injectable, Module } from '@nestjs/common';
import { DiscoveryModule, DiscoveryService } from '@nestjs/core';

export const Tarea = DiscoveryService.createDecorator<string>();

@Tarea('limpieza')
@Injectable()
export class LimpiezaService {}

@Tarea('correo')
@Injectable()
export class CorreoService {}

@Injectable()
export class SinMarcaService {}

@Injectable()
export class CatalogoService {
  constructor(private readonly discovery: DiscoveryService) {}

  // Exercise: return the names given to @Tarea, sorted alphabetically,
  // looking for them among the application's providers.
  nombres(): string[] {
    return [];
  }
}

@Module({
  imports: [DiscoveryModule],
  providers: [LimpiezaService, CorreoService, SinMarcaService, CatalogoService],
})
export class AppModule {}
