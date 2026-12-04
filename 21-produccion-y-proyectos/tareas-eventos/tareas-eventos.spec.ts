import { describe, expect, it } from 'vitest';
import { TaskEvents, type SseMessage } from './eventos.js';

describe('tareas-eventos: TaskEvents.forProject', () => {
  it('entrega solo los eventos del proyecto, con la forma { type, data }', () => {
    const eventos = new TaskEvents();
    const recibidos: SseMessage[] = [];
    eventos.forProject(1).subscribe((m) => recibidos.push(m));

    eventos.emit({ projectId: 1, type: 'task.created', task: { id: 10 } });
    eventos.emit({ projectId: 2, type: 'task.created', task: { id: 11 } });
    eventos.emit({ projectId: 1, type: 'task.updated', task: { id: 10, status: 'done' } });

    expect(recibidos, 'Debería recibir los dos eventos del proyecto 1, y ninguno del proyecto 2.').toEqual([
      { type: 'task.created', data: { id: 10 } },
      { type: 'task.updated', data: { id: 10, status: 'done' } },
    ]);
  });

  it('cada proyecto tiene su propio flujo', () => {
    const eventos = new TaskEvents();
    const uno: SseMessage[] = [];
    const dos: SseMessage[] = [];
    eventos.forProject(1).subscribe((m) => uno.push(m));
    eventos.forProject(2).subscribe((m) => dos.push(m));

    eventos.emit({ projectId: 2, type: 'task.created', task: 'B' });

    expect(uno).toEqual([]);
    expect(dos).toEqual([{ type: 'task.created', data: 'B' }]);
  });

  it('no emite lo que pasó antes de suscribirse y no termina solo', () => {
    const eventos = new TaskEvents();
    eventos.emit({ projectId: 1, type: 'task.created', task: 'viejo' });
    let completado = false;
    const recibidos: SseMessage[] = [];
    eventos.forProject(1).subscribe({ next: (m) => recibidos.push(m), complete: () => (completado = true) });
    eventos.emit({ projectId: 1, type: 'task.created', task: 'nuevo' });

    expect(recibidos.map((m) => m.data)).toEqual(['nuevo']);
    expect(completado, 'El flujo de eventos no debe completarse: sigue abierto mientras el cliente escucha.').toBe(false);
  });
});
