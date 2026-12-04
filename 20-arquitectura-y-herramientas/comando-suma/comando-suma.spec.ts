import { CommandTestFactory } from 'nest-commander-testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CliModule } from './cli.js';

async function ejecutar(argumentos: string[]): Promise<string[]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  log.mockClear();
  vi.spyOn(process, 'exit').mockImplementation(((codigo?: number) => {
    throw new Error(`commander terminó el proceso con el código ${codigo}`);
  }) as never);
  const comando = await CommandTestFactory.createTestingCommand({
    imports: [CliModule],
  }).compile();
  try {
    await CommandTestFactory.run(comando, argumentos);
  } catch (error) {
    expect.fail(
      `La CLI terminó con un error al ejecutar "${argumentos.join(' ')}": ${String(error).split('\n')[0]}`,
    );
  }
  return log.mock.calls.map((llamada) => String(llamada[0]));
}

describe('comando-suma', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('suma los números recibidos', async () => {
    expect(
      await ejecutar(['suma', '2', '3', '10']),
      '`suma 2 3 10` debería imprimir un solo mensaje: 15.',
    ).toEqual(['15']);
  });

  it('con --doble multiplica por dos', async () => {
    expect(
      await ejecutar(['suma', '2', '3', '--doble']),
      '`suma 2 3 --doble` debería imprimir 10. Declara la opción con @Option({ flags: "-d, --doble" }).',
    ).toEqual(['10']);
    expect(
      await ejecutar(['suma', '-d', '4']),
      'La forma corta -d también debería funcionar: `suma -d 4` imprime 8.',
    ).toEqual(['8']);
  });

  it('no imprime nada y falla con un argumento que no es número', async () => {
    const escritura = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const salida = await ejecutar(['suma', '2', 'x']);
    const mensajes = escritura.mock.calls.map((llamada) => String(llamada[0]));

    expect(salida, 'Con un argumento inválido no debe imprimirse ninguna suma.').toEqual([]);
    expect(
      mensajes.join(''),
      'Debería informarse el error: "x" no es un número.',
    ).toContain('"x" no es un número');
  });
});
