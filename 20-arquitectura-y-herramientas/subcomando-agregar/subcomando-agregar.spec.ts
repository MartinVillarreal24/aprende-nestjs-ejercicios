import { CommandTestFactory } from 'nest-commander-testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CliModule } from './cli.js';

describe('subcomando-agregar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('agrega una tarea y luego aparece en la lista', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(process, 'exit').mockImplementation(((codigo?: number) => {
      throw new Error(`commander terminó el proceso con el código ${codigo}`);
    }) as never);
    const comando = await CommandTestFactory.createTestingCommand({
      imports: [CliModule],
    }).compile();

    try {
      await CommandTestFactory.run(comando, ['tareas', 'agregar', 'Leer']);
      await CommandTestFactory.run(comando, ['tareas', 'listar']);
    } catch (error) {
      expect.fail(
        `El subcomando no se reconoce (${String(error).split('\n')[0]}). Hay que declararlo con @SubCommand, añadirlo a subCommands de "tareas" y a providers del módulo.`,
      );
    }

    expect(
      log.mock.calls.map((llamada) => llamada[0]),
      '`tareas agregar Leer` debería imprimir "agregada: Leer" y `tareas listar` debería mostrar "Leer".',
    ).toEqual(['agregada: Leer', 'Leer']);
  });
});
