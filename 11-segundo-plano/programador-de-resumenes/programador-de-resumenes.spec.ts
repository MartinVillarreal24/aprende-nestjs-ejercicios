import { type INestApplication } from '@nestjs/common';
import { ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CorreosService, ResumenProgramador, UsuariosService } from './resumen.programador.js';

const usuarios = [
  { id: 1, nombre: 'Ana', email: 'ana@ejemplo.test' },
  { id: 2, nombre: 'Luis', email: 'luis@ejemplo.test' },
];

describe('programador-de-resumenes', () => {
  let app: INestApplication;
  let encolados: Array<[number, string]>;

  beforeEach(async () => {
    vi.useFakeTimers({ now: new Date('2026-03-05T07:59:00Z') });
    encolados = [];
    const moduleRef = await Test.createTestingModule({
      imports: [ScheduleModule.forRoot()],
      providers: [
        ResumenProgramador,
        { provide: UsuariosService, useValue: { todos: () => usuarios } },
        {
          provide: CorreosService,
          useValue: { encolarResumen: async (usuario: { id: number }, dia: string) => void encolados.push([usuario.id, dia]) },
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.useRealTimers();
  });

  it('encolarResumenes() encola un resumen por usuario con la fecha de hoy', async () => {
    const cantidad = await app.get(ResumenProgramador).encolarResumenes();

    expect(encolados, 'Debería encolarse un resumen por usuario con el día "2026-03-05" (AAAA-MM-DD, UTC).').toEqual([
      [1, '2026-03-05'],
      [2, '2026-03-05'],
    ]);
    expect(cantidad, 'encolarResumenes() debería devolver cuántos resúmenes encoló (2).').toBe(2);
  });

  it('se ejecuta solo a las 08:00 UTC', async () => {
    await vi.advanceTimersByTimeAsync(30_000);
    expect(encolados, 'A las 07:59:30 todavía no debería haberse ejecutado.').toEqual([]);

    await vi.advanceTimersByTimeAsync(60_000);
    expect(encolados, 'A las 08:00 UTC debería haberse ejecutado una vez (un resumen por usuario).').toHaveLength(2);
  });

  it('la tarea se llama resumen-diario', () => {
    const nombres = [...app.get(SchedulerRegistry).getCronJobs().keys()];

    expect(nombres, 'El @Cron debería llevar name: "resumen-diario".').toEqual(['resumen-diario']);
  });
});
