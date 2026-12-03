import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { RelojService, ResumenService, VentasRepository } from './resumen.js';

describe('ResumenService', () => {
  async function crear() {
    const moduleRef = await Test.createTestingModule({
      providers: [ResumenService],
    })
      .useMocker((token) => {
        if (token === RelojService) {
          return { mesActual: vi.fn().mockReturnValue('2026-01') };
        }
        if (token === VentasRepository) {
          return { total: vi.fn().mockReturnValue(30) };
        }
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
