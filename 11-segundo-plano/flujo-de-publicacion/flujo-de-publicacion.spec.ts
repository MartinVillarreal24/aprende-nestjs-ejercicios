import { getFlowProducerToken } from '@nestjs/bullmq';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicacionesService } from './publicaciones.js';

// No Redis: the FlowProducer is a double that records the tree it receives.
describe('flujo-de-publicacion', () => {
  const flujo = { add: vi.fn() };
  let servicio: PublicacionesService;

  beforeEach(async () => {
    flujo.add.mockReset();
    flujo.add.mockResolvedValue({ job: { id: 'padre-1' } });
    const moduleRef = await Test.createTestingModule({
      providers: [PublicacionesService, { provide: getFlowProducerToken('publicacion'), useValue: flujo }],
    }).compile();
    servicio = moduleRef.get(PublicacionesService);
  });

  it('crea un árbol con el padre "publicar" y dos hijos', async () => {
    await servicio.publicar('guía');

    expect(flujo.add, 'Debería llamarse a flujo.add una sola vez con el árbol completo.').toHaveBeenCalledTimes(1);
    expect(flujo.add.mock.calls[0]?.[0], 'El padre debería ser "publicar" en la cola "publicaciones", con { titulo }, y llevar dos hijos en la cola "pasos".').toEqual({
      name: 'publicar',
      queueName: 'publicaciones',
      data: { titulo: 'guía' },
      children: [
        { name: 'redactar', queueName: 'pasos', data: { paso: 1 } },
        { name: 'revisar', queueName: 'pasos', data: { paso: 2 } },
      ],
    });
  });

  it('devuelve el id del trabajo padre', async () => {
    const id = await servicio.publicar('guía');

    expect(id, 'publicar() debería devolver el id del padre: es lo que devuelve flujo.add en job.id.').toBe('padre-1');
  });
});
