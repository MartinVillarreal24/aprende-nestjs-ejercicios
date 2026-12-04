import { CommandTestFactory } from 'nest-commander-testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CliModule, TareasService } from './cli.js';

describe('comando-con-servicio', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('imprime cada tarea que da el servicio', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const comando = await CommandTestFactory.createTestingCommand({
      imports: [CliModule],
    })
      .overrideProvider(TareasService)
      .useValue({ pendientes: () => ['comprar pan', 'llamar a Ana'] })
      .compile();

    await CommandTestFactory.run(comando, ['pendientes']);

    expect(
      log.mock.calls.map((llamada) => llamada[0]),
      'El comando debería imprimir una línea por tarea que devuelve TareasService.pendientes(): "- comprar pan" y "- llamar a Ana". Inyéctalo en el constructor (sin olvidar super()).',
    ).toEqual(['- comprar pan', '- llamar a Ana']);
  });

  it('con el servicio real imprime las dos tareas de ejemplo', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const comando = await CommandTestFactory.createTestingCommand({
      imports: [CliModule],
    }).compile();

    await CommandTestFactory.run(comando, ['pendientes']);

    expect(
      log.mock.calls.map((llamada) => llamada[0]),
      'Con el servicio real deberían salir "- Aprender Nest" y "- Escribir un script".',
    ).toEqual(['- Aprender Nest', '- Escribir un script']);
  });
});
