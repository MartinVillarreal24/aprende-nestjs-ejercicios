import { AiModule } from '@nestjs/ai';
import { FakeEmbeddingModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { BuscadorService, type Entrada } from './buscador.service.js';

const indice: Entrada[] = [
  { texto: 'helecho: sombra y agua', vector: [1, 0, 1] },
  { texto: 'cactus: mucho sol', vector: [0, 1, 0] },
  { texto: 'hortensia: sombra', vector: [1, 0, 0] },
];

async function crear(vectorDeLaConsulta: number[]) {
  const modelo = new FakeEmbeddingModel([{ embeddings: [vectorDeLaConsulta] }]);
  const moduleRef = await Test.createTestingModule({
    imports: [AiModule.forRoot({ embeddingModels: { default: modelo } })],
    providers: [BuscadorService],
  }).compile();
  return { buscador: moduleRef.get(BuscadorService), modelo };
}

describe('buscar-por-significado', () => {
  it('devuelve los textos más parecidos, del más al menos parecido', async () => {
    const { buscador } = await crear([1, 0, 0.2]);

    const resultado = await buscador.buscar('planta que viva en la sombra', indice, 2);

    expect(resultado, 'Ordena por cosineSimilarity descendente y corta con `cuantos`.').toEqual([
      'hortensia: sombra',
      'helecho: sombra y agua',
    ]);
  });

  it('con otra consulta cambia el orden', async () => {
    const { buscador } = await crear([0, 1, 0]);

    const resultado = await buscador.buscar('planta de desierto', indice, 1);

    expect(resultado).toEqual(['cactus: mucho sol']);
  });

  it('embebe la consulta una sola vez', async () => {
    const { buscador, modelo } = await crear([0, 1, 0]);

    await buscador.buscar('planta de desierto', indice, 1);

    expect(modelo.calls, 'Solo la consulta se convierte en vector: el índice ya trae los suyos.').toHaveLength(1);
    expect(modelo.calls[0]?.values).toEqual(['planta de desierto']);
  });
});
