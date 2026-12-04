import { LocksModule } from '@nestjs/locks';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CajaService } from './caja.js';

describe('cierre-sin-solapes', () => {
  let caja: CajaService;
  let cerrar: () => Promise<void>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [LocksModule.forRoot()],
      providers: [CajaService],
    }).compile();
    await moduleRef.init();
    caja = moduleRef.get(CajaService);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('dos cierres a la vez: uno se ejecuta y el otro responde "ya-en-curso"', async () => {
    const resultados = await Promise.all([caja.cerrar(), caja.cerrar()]);

    expect(resultados.slice().sort(), 'Uno de los cierres debería devolver "cerrada" y el otro "ya-en-curso".').toEqual(['cerrada', 'ya-en-curso']);
    expect(caja.cierres, 'El cierre solo debería haberse ejecutado una vez. ¿Lo envuelves en locks.withLock?').toBe(1);
  });

  it('cuando el cierre termina, se puede volver a cerrar', async () => {
    await caja.cerrar();
    const segundo = await caja.cerrar();

    expect(segundo, 'El bloqueo debería liberarse al terminar el cierre.').toBe('cerrada');
    expect(caja.cierres).toBe(2);
  });
});
