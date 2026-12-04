import type { ModelMessage } from 'ai';
import { describe, expect, it } from 'vitest';
import { HistorialService } from './historial.service.js';

const largo = 'primera pregunta larga '.repeat(10);

describe('historial-con-tope', () => {
  it('una conversación corta se devuelve entera', () => {
    const servicio = new HistorialService();
    const mensajes: ModelMessage[] = [
      { role: 'user', content: 'hola' },
      { role: 'assistant', content: 'ok' },
    ];
    servicio.guardar('c1', mensajes);

    expect(servicio.historial('c1'), 'Si todo cabe, devuelve todos los mensajes.').toEqual(mensajes);
  });

  it('descarta lo más antiguo cuando no cabe y empieza por un mensaje de usuario', () => {
    const servicio = new HistorialService();
    servicio.guardar('c1', [
      { role: 'user', content: largo },
      { role: 'assistant', content: 'respuesta' },
      { role: 'user', content: 'hola' },
      { role: 'assistant', content: 'ok' },
    ]);

    const roles = servicio.historial('c1').map((mensaje) => mensaje.role);

    expect(roles, 'La pregunta larga no cabe; el mensaje de asistente que sobra al principio también se descarta.').toEqual([
      'user',
      'assistant',
    ]);
  });

  it('respeta el orden original de los mensajes', () => {
    const servicio = new HistorialService();
    servicio.guardar('c1', [
      { role: 'user', content: largo },
      { role: 'assistant', content: 'respuesta' },
      { role: 'user', content: 'hola' },
      { role: 'assistant', content: 'ok' },
    ]);

    expect(servicio.historial('c1').map((mensaje) => mensaje.content)).toEqual(['hola', 'ok']);
  });

  it('una conversación desconocida devuelve una lista vacía', () => {
    expect(new HistorialService().historial('nada')).toEqual([]);
  });
});
