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

// In the real application this would be a provider's model. Here, one that
// always fails, so that no test depends on it by accident.
const modeloDeProduccion = new FakeModel(() => providerError(401, { message: 'No hay clave de API' }));

@Module({
  imports: [AiModule.forRoot({ models: { default: modeloDeProduccion }, defaults: { retry: false } })],
  providers: [SaludoService],
})
export class AppModule {}

// Creates AppModule's testing module with `modelo` in place of the `default` model.
export async function crearModuloDePrueba(modelo: LanguageModel): Promise<TestingModule> {
  return overrideModels(Test.createTestingModule({ imports: [AppModule] }), { default: modelo }).compile();
}
