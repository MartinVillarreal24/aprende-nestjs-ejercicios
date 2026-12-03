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

  async crearInforme(): Promise<InformeService> {
    return this.moduleRef.create(InformeService);
  }
}

@Module({
  providers: [SaludoService, FabricaService],
})
export class AppModule {}
