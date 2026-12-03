import { ConfigurableModuleBuilder, Inject, Injectable, Module } from '@nestjs/common';

export interface TarifaOpciones {
  porcentaje: number;
}

// Exercise: configure the builder so that
//  - the static method is called register (and registerAsync for the async version),
//  - a class used with useClass in registerAsync provides its options by
//    implementing a method named crearOpciones,
//  - an extra option isGlobal (default false) makes the dynamic module global.
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<TarifaOpciones>()
    .setClassMethodName('register')
    .setFactoryMethodName('crearOpciones')
    .setExtras({ isGlobal: false }, (definicion, extras) => ({
      ...definicion,
      global: extras.isGlobal,
    }))
    .build();

@Injectable()
export class TarifaService {
  constructor(@Inject(MODULE_OPTIONS_TOKEN) private readonly opciones: TarifaOpciones) {}

  aplicar(precio: number): number {
    return precio + (precio * this.opciones.porcentaje) / 100;
  }
}

@Module({
  providers: [TarifaService],
  exports: [TarifaService],
})
export class TarifaModule extends ConfigurableModuleClass {}
