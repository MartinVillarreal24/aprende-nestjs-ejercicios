import { fileURLToPath } from 'node:url';
import { build, type Rollup } from 'vite';
import { describe, expect, it } from 'vitest';

const entrada = fileURLToPath(new URL('./frontend.ts', import.meta.url));

async function compilarParaNavegador(): Promise<string> {
  const resultado = (await build({
    root: fileURLToPath(new URL('.', import.meta.url)),
    logLevel: 'silent',
    configFile: false,
    build: {
      write: false,
      minify: false,
      lib: { entry: entrada, formats: ['es'], fileName: 'frontend' },
    },
  })) as Rollup.RollupOutput[];
  return resultado[0].output.map((pieza) => ('code' in pieza ? pieza.code : '')).join('\n');
}

describe('modelo-compartido', () => {
  it('el modelo se compila para el navegador', async () => {
    let codigo = '';
    try {
      codigo = await compilarParaNavegador();
    } catch (error) {
      expect.fail(
        `El navegador no pudo compilar el modelo. En el navegador @nestjs/graphql solo ofrece los decoradores; no uses ID, Int ni Float. Detalle: ${(error as Error).message.match(/"[A-Za-z]+" is not exported/)?.[0] ?? 'error de compilación'}.`,
      );
    }

    expect(codigo, 'El código para el navegador debería incluir la clase Libro.').toContain('Libro');
  });

  it('el código para el navegador no arrastra el motor de GraphQL', async () => {
    let codigo = '';
    try {
      codigo = await compilarParaNavegador();
    } catch {
      expect.fail('Primero haz que el modelo compile para el navegador.');
    }

    expect(codigo, 'No debería entrar TypeMetadataStorage: en el navegador los decoradores no hacen nada.').not.toContain(
      'TypeMetadataStorage',
    );
    expect(codigo.length, 'El paquete del navegador debería ser pequeño (solo los decoradores vacíos y tu clase).').toBeLessThan(4000);
  });
});
