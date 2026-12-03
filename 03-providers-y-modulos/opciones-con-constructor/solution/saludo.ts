import { ConfigurableModuleBuilder, Inject, Injectable, Module } from '@nestjs/common';

export interface SaludoOpciones {
  saludo: string;
}

// Exercise: use ConfigurableModuleBuilder<SaludoOpciones> to generate
// ConfigurableModuleClass and MODULE_OPTIONS_TOKEN, with the static method
// named forRoot. Then make SaludoModule extend ConfigurableModuleClass.
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<SaludoOpciones>().setClassMethodName('forRoot').build();

@Injectable()
export class SaludoService {
  constructor(@Inject(MODULE_OPTIONS_TOKEN) private readonly opciones: SaludoOpciones) {}

  saludar(nombre: string): string {
    return `${this.opciones.saludo}, ${nombre}`;
  }
}

@Module({
  providers: [SaludoService],
  exports: [SaludoService],
})
export class SaludoModule extends ConfigurableModuleClass {}
