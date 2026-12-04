import { Injectable, Module } from '@nestjs/common';
import { AiModule, AiService } from '@nestjs/ai';
import { FakeModel, overrideModels, providerError } from '@nestjs/ai/testing';
import { Test, type TestingModule } from '@nestjs/testing';
import type { LanguageModel } from 'ai';

@Injectable()
export class SaludoService {
  constructor(private readonly ai: AiService) {}

  async saludar(nombre: string): Promise<string> {
    const resultado = await this.ai.generateText({ prompt: `Saluda a ${nombre}.` });
    return resultado.text;
  }
}

// En la aplicación real este sería un modelo de un proveedor. Aquí, uno que
// siempre falla, para que ninguna prueba dependa de él por accidente.
const modeloDeProduccion = new FakeModel(() => providerError(401, { message: 'No hay clave de API' }));

@Module({
  imports: [AiModule.forRoot({ models: { default: modeloDeProduccion }, defaults: { retry: false } })],
  providers: [SaludoService],
})
export class AppModule {}

// Crea el módulo de pruebas de AppModule con `modelo` en lugar del modelo `default`.
export async function crearModuloDePrueba(modelo: LanguageModel): Promise<TestingModule> {
  return overrideModels(Test.createTestingModule({ imports: [AppModule] }), { default: modelo }).compile();
}
