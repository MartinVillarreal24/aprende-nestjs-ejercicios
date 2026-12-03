import { Injectable, Module } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

@Injectable()
export class SaludoService {
  saludar(nombre: string): string {
    return `Hola, ${nombre}`;
  }
}

// Not registered in any module: whoever needs it creates it.
@Injectable()
export class InformeService {
  constructor(private readonly saludo: SaludoService) {}

  titulo(): string {
    return this.saludo.saludar('informe');
  }
}

@Injectable()
export class FabricaService {
  constructor(private readonly moduleRef: ModuleRef) {}

  // Exercise: build an InformeService with its dependencies injected.
  async crearInforme(): Promise<InformeService> {
    return new InformeService(undefined as unknown as SaludoService);
  }
}

@Module({
  providers: [SaludoService, FabricaService],
})
export class AppModule {}
