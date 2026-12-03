import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { LazyModuleLoader } from '@nestjs/core';

// How many times the heavy service has been built.
export const estado = { construcciones: 0 };

@Injectable()
export class PesadoService {
  constructor() {
    estado.construcciones += 1;
  }

  calcular(): string {
    return 'cálculo terminado';
  }
}

@Module({
  providers: [PesadoService],
  exports: [PesadoService],
})
export class PesadoModule {}

// PesadoModule is loaded the first time a request needs it.
@Controller('calculo')
export class CalculoController {
  constructor(private readonly lazyModuleLoader: LazyModuleLoader) {}

  @Get()
  async calcular(): Promise<string> {
    const moduleRef = await this.lazyModuleLoader.load(() => PesadoModule);
    return moduleRef.get(PesadoService).calcular();
  }
}

@Module({
  controllers: [CalculoController],
})
export class AppModule {}
