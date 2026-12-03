import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { RunnerTask as Task, RunnerTestCase as Test } from 'vitest';
import { startVitest } from 'vitest/node';

// Runs YOUR spec (carrito.spec.ts) again, once per buggy copy of the code under test,
// and checks that it notices every bug. This file is not part of the exercise
// to edit: only carrito.spec.ts is.
const carpeta = dirname(fileURLToPath(import.meta.url));
const objetivo = join(carpeta, 'carrito.service.ts');
const silencio = new Writable({
  write(_trozo, _codificacion, listo) {
    listo();
  },
});

function recoger(tareas: Task[]): Test[] {
  return tareas.flatMap((tarea) => (tarea.type === 'suite' ? recoger(tarea.tasks) : [tarea]));
}

interface Resultado {
  pasa: boolean;
  pruebas: number;
}

async function ejecutar(variante: string | null): Promise<Resultado> {
  const vitest = await startVitest(
    'test',
    [join(carpeta, 'carrito.spec.ts')],
    { run: true, watch: false, root: carpeta, config: false, reporters: [], include: ['carrito.spec.ts'], exclude: ['**/node_modules/**', '**/solution/**'] },
    {
      cacheDir: join(tmpdir(), 'aprende-nestjs-vitest'),
      plugins: [
        {
          name: 'variante-con-error',
          enforce: 'pre',
          async resolveId(origen, importador, opciones) {
            if (!variante || !importador) return null;
            const resuelto = await this.resolve(origen, importador, {
              ...opciones,
              skipSelf: true,
            });
            return resuelto?.id === objetivo ? join(carpeta, 'variantes', variante) : null;
          },
        },
      ],
    },
    { stdout: silencio, stderr: silencio },
  );
  const archivos = vitest.state.getFiles();
  const pruebas = archivos.flatMap((archivo) => recoger(archivo.tasks)).filter((tarea) => tarea.result?.state === 'pass').length;
  const pasa = archivos.length > 0 && archivos.every((archivo) => archivo.result?.state !== 'fail');
  await vitest.close();
  return { pasa, pruebas };
}

const errores: Array<[string, string]> = [
  ['agregar ignora la cantidad y siempre suma 1', 'ignora-la-cantidad.ts'],
  ['se acepta un producto que no existe en el catalogo', 'producto-desconocido-permitido.ts'],
  ['agregar dos veces el mismo producto no suma, reemplaza', 'no-acumula.ts'],
  ['el total no multiplica por la cantidad', 'total-sin-cantidad.ts'],
  ['se acepta una cantidad negativa o cero', 'cantidad-negativa-permitida.ts'],
  ['se acepta una cantidad con decimales', 'cantidad-decimal-permitida.ts'],
];

describe('probar-carrito', () => {
  it('tu spec pasa con el código correcto y tiene al menos 5 pruebas', async () => {
    const real = await ejecutar(null);

    expect(real.pasa, 'Tu spec carrito.spec.ts debería pasar con el código correcto: ejecútalo y revisa qué falla (o si tiene errores de sintaxis).').toBe(true);
    expect(real.pruebas, 'Tu spec debería tener al menos 5 pruebas que pasen (it con expect dentro; las que dejas como it.todo no cuentan).').toBeGreaterThanOrEqual(5);
  }, 30000);

  it.each(errores)('tu spec detecta: %s', async (descripcion, archivo) => {
    const resultado = await ejecutar(archivo);

    expect(resultado.pasa, `Tu spec no detecta este error: ${descripcion}. Añade una prueba que falle cuando el código tiene ese fallo.`).toBe(false);
  }, 30000);
});
