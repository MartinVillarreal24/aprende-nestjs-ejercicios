import { Controller, Get, UseFilters } from '@nestjs/common';
import { AiModule, AiService } from '@nestjs/ai';
import { FakeModel, providerError } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { IaNoDisponibleFilter } from './ia-no-disponible.filter.js';

@Controller('ayuda')
@UseFilters(IaNoDisponibleFilter)
class AyudaController {
  constructor(private readonly ai: AiService) {}

  @Get()
  async ayuda() {
    const resultado = await this.ai.generateText({ prompt: 'ayuda' });
    return { texto: resultado.text };
  }
}

async function crearApp(modelo: FakeModel) {
  const moduleRef = await Test.createTestingModule({
    imports: [AiModule.forRoot({ models: { default: modelo }, defaults: { retry: false } })],
    controllers: [AyudaController],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
}

describe('traducir-el-fallo', () => {
  it('responde 503 con un mensaje amable cuando el modelo falla', async () => {
    const app = await crearApp(new FakeModel([providerError(500)]));

    const res = await request(app.getHttpServer()).get('/ayuda');

    expect(res.status, 'Un AiModelError debería responder 503, no 500.').toBe(503);
    expect(res.body, 'El cuerpo debería ser { message: ... } con el texto del enunciado.').toEqual({
      message: 'El asistente no está disponible. Inténtalo en unos minutos.',
    });
    await app.close();
  });

  it('no toca las respuestas correctas', async () => {
    const app = await crearApp(new FakeModel(['Hola']));

    const res = await request(app.getHttpServer()).get('/ayuda');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ texto: 'Hola' });
    await app.close();
  });
});
