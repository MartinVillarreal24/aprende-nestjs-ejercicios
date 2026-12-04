import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { RelojService, ResumenService, VentasRepository } from './resumen.js';

// Exercise: ResumenService depends on VentasRepository and RelojService, and
// we do not register them: useMocker creates a double for each missing
// dependency. Complete the useMocker function (it returns nothing today) so
// that:
//   - the clock says the current month is '2026-01'
//   - the repository returns 30 as the total of any month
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
