import { type INestApplication } from '@nestjs/common';
import { ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MantenimientoService } from './mantenimiento.js';

describe('tarea-de-limpieza', () => {
  let app: INestApplication;
  let servicio: MantenimientoService;

  beforeEach(async () => {
    // Reloj falso ANTES de arrancar: los temporizadores se crean al iniciar la aplicación.
    vi.useFakeTimers({ now: new Date('2026-01-01T10:30:00Z') });
    const moduleRef = await Test.createTestingModule({
      imports: [ScheduleModule.forRoot()],
      providers: [MantenimientoService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    servicio = app.get(MantenimientoService);
  });

  afterEach(async () => {
    await app.close();
    vi.useRealTimers();
  });

  it('precalentar() se ejecuta una sola vez, tras 500 ms', async () => {
    await vi.advanceTimersByTimeAsync(400);
    expect(servicio.llamadas.arranque, 'A los 400 ms precalentar() todavía no debería haberse ejecutado.').toBe(0);

    await vi.advanceTimersByTimeAsync(5000);
    expect(servicio.llamadas.arranque, 'precalentar() debería ejecutarse exactamente una vez (usa @Timeout).').toBe(1);
  });

  it('limpiarSesiones() se ejecuta cada segundo', async () => {
    await vi.advanceTimersByTimeAsync(3500);

    expect(servicio.llamadas.limpieza, 'Tras 3,5 s limpiarSesiones() debería haberse ejecutado 3 veces (usa @Interval(1000)).').toBe(3);
  });

  it('generarInforme() se ejecuta al comenzar cada hora', async () => {
    await vi.advanceTimersByTimeAsync(29 * 60_000);
    expect(servicio.llamadas.informe, 'A las 10:59 todavía no debería haber informe.').toBe(0);

    await vi.advanceTimersByTimeAsync(2 * 60_000);
    expect(servicio.llamadas.informe, 'A las 11:01 debería haberse generado el informe de las 11:00 (usa @Cron con "0 0 * * * *").').toBe(1);
  });

  it('las tareas tienen nombre en el SchedulerRegistry', () => {
    const registro = app.get(SchedulerRegistry);

    expect(registro.getTimeouts(), 'El @Timeout debería llamarse "arranque".').toContain('arranque');
    expect(registro.getIntervals(), 'El @Interval debería llamarse "limpieza".').toContain('limpieza');
    expect([...registro.getCronJobs().keys()], 'El @Cron debería llamarse "informe" (opción name).').toContain('informe');
  });
});
