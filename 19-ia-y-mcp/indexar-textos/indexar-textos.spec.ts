import { AiModule } from '@nestjs/ai';
import { FakeEmbeddingModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { IndiceService } from './indice.service.js';

// Un "modelo de embeddings" de mentira: un vector de 3 posiciones que cuenta
// si el texto menciona sombra, sol o agua.
const palabras = ['sombra', 'sol', 'agua'];
const crearModelo = () =>
  new FakeEmbeddingModel((llamada) => ({
    embeddings: llamada.values.map((texto) => palabras.map((p) => (texto.includes(p) ? 1 : 0))),
  }));

describe('indexar-textos', () => {
  it('devuelve cada texto con su vector, en el mismo orden', async () => {
    const modelo = crearModelo();
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ embeddingModels: { default: modelo } })],
      providers: [IndiceService],
    }).compile();

    const entradas = await moduleRef.get(IndiceService).indexar(['helecho de sombra', 'cactus al sol', 'sombra y agua']);

    expect(entradas, 'Cada entrada debería ser { texto, vector }, en el orden de los textos.').toEqual([
      { texto: 'helecho de sombra', vector: [1, 0, 0] },
      { texto: 'cactus al sol', vector: [0, 1, 0] },
      { texto: 'sombra y agua', vector: [1, 0, 1] },
    ]);
  });

  it('manda todos los textos en una sola llamada a embedMany()', async () => {
    const modelo = crearModelo();
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ embeddingModels: { default: modelo } })],
      providers: [IndiceService],
    }).compile();

    await moduleRef.get(IndiceService).indexar(['a', 'b', 'c']);

    expect(modelo.calls, 'Una sola petición al proveedor: usa embedMany(), no un embed() por texto.').toHaveLength(1);
    expect(modelo.calls[0]?.values).toEqual(['a', 'b', 'c']);
  });
});
