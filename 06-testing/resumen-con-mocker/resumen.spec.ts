import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { RelojService, ResumenService, VentasRepository } from './resumen.js';

// ResumenService depende de VentasRepository y RelojService, y no los
// registramos: useMocker crea un doble para cada dependencia que falta.
// Completa la función de useMocker (hoy no devuelve nada) para que:
//   - el reloj diga que el mes actual es '2026-01'
//   - el repositorio devuelva 30 como total de cualquier mes
describe('ResumenService', () => {
  async function crear() {
    const moduleRef = await Test.createTestingModule({
      providers: [ResumenService],
    })
      .useMocker((token) => {
        // TODO
      })
      .compile();

    return {
      servicio: moduleRef.get(ResumenService),
      ventas: moduleRef.get(VentasRepository),
    };
  }

  it('escribe el total del mes que indica el reloj', async () => {
    const { servicio } = await crear();

    expect(servicio.texto()).toBe('Ventas de 2026-01: 30 €');
  });

  it('pide al repositorio el total de ese mes', async () => {
    const { servicio, ventas } = await crear();

    servicio.texto();

    expect(ventas.total).toHaveBeenCalledWith('2026-01');
  });
});
