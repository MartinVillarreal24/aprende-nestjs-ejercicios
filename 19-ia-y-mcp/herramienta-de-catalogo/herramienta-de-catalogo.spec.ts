import { AiModule, AiService } from '@nestjs/ai';
import { FakeModel, callTool } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { CatalogoTools } from './catalogo.tools.js';

describe('herramienta-de-catalogo', () => {
  it('el modelo puede llamar a buscar-producto y leer el resultado', async () => {
    const modelo = new FakeModel([
      { toolCalls: [{ name: 'buscar-producto', input: { nombre: 'Helecho' } }] },
      (llamada) => `Cuesta ${JSON.stringify(llamada.toolResults[0]?.output)}`,
    ]);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [CatalogoTools],
    }).compile();
    await moduleRef.init();

    const resultado = await moduleRef
      .get(AiService)
      .generateText({ prompt: '¿Cuánto cuesta el helecho?', tools: ['buscar-producto'] })
      .catch((e: Error) => e);

    expect(resultado instanceof Error ? resultado.message : resultado.text, 'La herramienta debería llamarse \'buscar-producto\'.').toBe(
      'Cuesta {"nombre":"Helecho","precio":12}',
    );
    const enviada = modelo.calls[0]?.options.tools?.find((t) => t.name === 'buscar-producto');
    expect(enviada, 'El modelo debería ver la herramienta buscar-producto.').toBeDefined();
    expect((enviada as { description?: string }).description, 'Añade una `description` para que el modelo sepa cuándo usarla.').toBeTruthy();
  });

  it('valida la entrada con el esquema antes de ejecutar el método', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: new FakeModel() } })],
      providers: [CatalogoTools],
    }).compile();

    const error = await callTool(moduleRef, 'buscar-producto', { nombre: 5 }).catch((e: Error) => e);

    expect(error, 'Con `inputSchema` (nombre: texto), un número debería rechazarse antes de llegar al método.').toBeInstanceOf(Error);
    expect((error as Error).message).toContain('expected string');
  });
});
