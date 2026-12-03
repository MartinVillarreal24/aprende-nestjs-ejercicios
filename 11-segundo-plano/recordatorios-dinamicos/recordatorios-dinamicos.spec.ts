import { type INestApplication } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RecordatoriosService } from './recordatorios.js';

describe('recordatorios-dinamicos', () => {
  let app: INestApplication;
  let servicio: RecordatoriosService;

  beforeEach(async () => {
    vi.useFakeTimers({ now: new Date('2026-01-01T10:00:00Z') });
    const moduleRef = await Test.createTestingModule({
      imports: [ScheduleModule.forRoot()],
      providers: [RecordatoriosService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    servicio = app.get(RecordatoriosService);
  });

  afterEach(async () => {
    await app.close();
    vi.useRealTimers();
  });

  it('programar() crea una tarea que se ejecuta cada segundo', async () => {
    servicio.programar('cafe', '* * * * * *');

    await vi.advanceTimersByTimeAsync(3000);

    expect(servicio.enviados, 'Tras 3 s la tarea debería haberse ejecutado 3 veces (programar() debe crear, registrar y arrancar el CronJob).').toEqual(['cafe', 'cafe', 'cafe']);
    expect(servicio.programadas(), 'programadas() debería listar el nombre de la tarea.').toEqual(['cafe']);
  });

  it('pausar() detiene la tarea y reanudar() la vuelve a arrancar', async () => {
    servicio.programar('agua', '* * * * * *');
    await vi.advanceTimersByTimeAsync(2000);

    servicio.pausar('agua');
    await vi.advanceTimersByTimeAsync(5000);
    expect(servicio.enviados, 'Pausada, la tarea no debería ejecutarse más.').toHaveLength(2);

    servicio.reanudar('agua');
    await vi.advanceTimersByTimeAsync(2000);
    expect(servicio.enviados, 'Al reanudar, la tarea debería volver a ejecutarse.').toHaveLength(4);
    expect(servicio.programadas(), 'Una tarea pausada sigue existiendo en el registro.').toEqual(['agua']);
  });

  it('cancelar() borra la tarea del registro', async () => {
    servicio.programar('estirar', '* * * * * *');
    servicio.programar('descanso', '* * * * * *');

    servicio.cancelar('estirar');
    await vi.advanceTimersByTimeAsync(2000);

    expect(servicio.programadas(), 'Tras cancelar "estirar" solo debería quedar "descanso".').toEqual(['descanso']);
    expect(servicio.enviados, 'La tarea cancelada no debería ejecutarse.').toEqual(['descanso', 'descanso']);
  });
});
