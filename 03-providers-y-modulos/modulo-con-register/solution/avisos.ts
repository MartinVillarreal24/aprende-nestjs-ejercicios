import { DynamicModule, Inject, Injectable, Module } from '@nestjs/common';

export const AVISOS_OPCIONES = 'AVISOS_OPCIONES';

export interface AvisosOpciones {
  prefijo: string;
}

@Injectable()
export class AvisosService {
  constructor(@Inject(AVISOS_OPCIONES) private readonly opciones: AvisosOpciones) {}

  avisar(texto: string): string {
    return `${this.opciones.prefijo} ${texto}`;
  }
}

// Exercise: implement `register(opciones)`. It returns a dynamic module that
// provides the options under AVISOS_OPCIONES and AvisosService, and exports the service.
@Module({})
export class AvisosModule {
  static register(opciones: AvisosOpciones): DynamicModule {
    return {
      module: AvisosModule,
      providers: [{ provide: AVISOS_OPCIONES, useValue: opciones }, AvisosService],
      exports: [AvisosService],
    };
  }
}
