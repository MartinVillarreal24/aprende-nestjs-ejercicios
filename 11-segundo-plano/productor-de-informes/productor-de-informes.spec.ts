import { getQueueToken } from '@nestjs/bullmq';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InformesService } from './informes.service.js';

// No hace falta Redis: sustituimos la cola por un doble que solo anota las llamadas.
describe('productor-de-informes', () => {
  const cola = { add: vi.fn() };
  let servicio: InformesService;

  beforeEach(async () => {
    cola.add.mockReset();
    cola.add.mockResolvedValue({ id: '42' });
    const moduleRef = await Test.createTestingModule({
      providers: [InformesService, { provide: getQueueToken('informes'), useValue: cola }],
    }).compile();
    servicio = moduleRef.get(InformesService);
  });

  const reintentos = { attempts: 3, backoff: { type: 'exponential', delay: 500 }, removeOnComplete: 100 };

  it('encolar() añade el trabajo "generar" con reintentos y limpieza', async () => {
    const resultado = await servicio.encolar({ titulo: 'ventas', paginas: 3 });

    expect(resultado, 'encolar() debería devolver { id } con el id del trabajo.').toEqual({ id: '42' });
    expect(cola.add, 'La cola debería recibir el nombre "generar", los datos y las opciones de reintento (attempts, backoff, removeOnComplete).').toHaveBeenCalledWith(
      'generar',
      { titulo: 'ventas', paginas: 3 },
      reintentos,
    );
  });

  it('encolarUrgente() añade prioridad 1 sin perder los reintentos', async () => {
    await servicio.encolarUrgente({ titulo: 'urgente', paginas: 1 });

    expect(cola.add, 'encolarUrgente() debería usar las mismas opciones que encolar() más priority: 1.').toHaveBeenCalledWith(
      'generar',
      { titulo: 'urgente', paginas: 1 },
      { ...reintentos, priority: 1 },
    );
  });

  it('encolarUnico() fija el jobId a partir del título', async () => {
    await servicio.encolarUnico({ titulo: 'mensual', paginas: 2 });

    expect(cola.add, 'encolarUnico() debería usar jobId: "informe-mensual" además de las opciones de reintento.').toHaveBeenCalledWith(
      'generar',
      { titulo: 'mensual', paginas: 2 },
      { ...reintentos, jobId: 'informe-mensual' },
    );
  });
});
