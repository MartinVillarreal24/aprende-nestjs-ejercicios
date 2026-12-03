import { DynamicModule, Inject, Injectable, Module } from '@nestjs/common';

export const RELOJ_OPCIONES = 'RELOJ_OPCIONES';

export interface RelojOpciones {
  zona: string;
}

@Injectable()
export class RelojService {
  constructor(@Inject(RELOJ_OPCIONES) private readonly opciones: RelojOpciones) {}

  zona(): string {
    return this.opciones.zona;
  }
}

// Exercise: implement `forRoot(opciones)` so that RelojService is available in
// the whole application after importing RelojModule.forRoot(...) only once.
@Module({})
export class RelojModule {
  static forRoot(opciones: RelojOpciones): DynamicModule {
    return {
      module: RelojModule,
      global: true,
      providers: [{ provide: RELOJ_OPCIONES, useValue: opciones }, RelojService],
      exports: [RelojService],
    };
  }
}
