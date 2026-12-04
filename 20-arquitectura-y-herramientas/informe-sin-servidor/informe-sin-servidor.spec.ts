import { describe, expect, it } from 'vitest';
import { generarInforme, TareasService } from './informe.js';

describe('informe-sin-servidor', () => {
  it('devuelve el resumen que da TareasService', async () => {
    const informe = await generarInforme();

    expect(
      informe,
      'generarInforme() debería devolver "1 de 2 tareas pendientes": pide TareasService al contexto y llama a resumen().',
    ).toBe('1 de 2 tareas pendientes');
  });

  it('cierra el contexto al terminar', async () => {
    const antes = TareasService.cierres;

    await generarInforme();

    expect(
      TareasService.cierres - antes,
      'Después de generar el informe debes llamar a app.close(): así Nest ejecuta onApplicationShutdown una vez.',
    ).toBe(1);
  });

  it('cierra el contexto aunque el servicio falle', async () => {
    const original = TareasService.prototype.resumen;
    TareasService.prototype.resumen = () => {
      throw new Error('fallo de prueba');
    };
    const antes = TareasService.cierres;

    try {
      await expect(
        generarInforme(),
        'Si resumen() lanza un error, generarInforme() debería rechazar con ese mismo error.',
      ).rejects.toThrow('fallo de prueba');
      expect(
        TareasService.cierres - antes,
        'El contexto debe cerrarse también cuando hay un error: usa try/finally.',
      ).toBe(1);
    } finally {
      TareasService.prototype.resumen = original;
    }
  });
});
