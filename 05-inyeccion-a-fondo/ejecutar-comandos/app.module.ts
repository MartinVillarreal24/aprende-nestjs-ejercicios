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

  // Exercise: run the method decorated with @Comando(nombre) and return its
  // result; return undefined if there is none.
  ejecutar(nombre: string): string | undefined {
    return undefined;
  }
}

@Module({
  imports: [DiscoveryModule],
  providers: [SaludosService, EjecutorService],
})
export class AppModule {}
