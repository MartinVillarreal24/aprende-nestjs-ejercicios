import { Injectable, Module } from '@nestjs/common';
import { DiscoveryModule, DiscoveryService, MetadataScanner } from '@nestjs/core';

export const Comando = DiscoveryService.createDecorator<string>();

@Injectable()
export class SaludosService {
  @Comando('saludar')
  saludar(): string {
    return 'hola';
  }

  @Comando('despedir')
  despedir(): string {
    return 'adiós';
  }

  interno(): string {
    return 'no es un comando';
  }
}

@Injectable()
export class EjecutorService {
  constructor(
    private readonly discovery: DiscoveryService,
    private readonly scanner: MetadataScanner,
  ) {}

  ejecutar(nombre: string): string | undefined {
    for (const proveedor of this.discovery.getProviders()) {
      if (!proveedor.instance) {
        continue;
      }
      const prototipo = Object.getPrototypeOf(proveedor.instance);
      for (const metodo of this.scanner.getAllMethodNames(prototipo)) {
        const comando = this.discovery.getMetadataByDecorator(
          Comando,
          proveedor,
          metodo,
        );
        if (comando === nombre) {
          return proveedor.instance[metodo]();
        }
      }
    }
    return undefined;
  }
}

@Module({
  imports: [DiscoveryModule],
  providers: [SaludosService, EjecutorService],
})
export class AppModule {}
