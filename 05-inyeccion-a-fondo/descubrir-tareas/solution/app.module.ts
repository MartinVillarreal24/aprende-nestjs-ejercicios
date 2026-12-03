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

  nombres(): string[] {
    const nombres: string[] = [];
    for (const proveedor of this.discovery.getProviders()) {
      const nombre = this.discovery.getMetadataByDecorator(Tarea, proveedor);
      if (nombre !== undefined) {
        nombres.push(nombre);
      }
    }
    return nombres.sort();
  }
}

@Module({
  imports: [DiscoveryModule],
  providers: [LimpiezaService, CorreoService, SinMarcaService, CatalogoService],
})
export class AppModule {}
