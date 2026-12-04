import { ConflictException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ConversacionesService } from './conversaciones.service.js';

describe('reclamar-conversacion', () => {
  it('la primera reclamación pasa y la segunda de la misma conversación falla', () => {
    const servicio = new ConversacionesService();

    servicio.reclamar('c1');

    expect(() => servicio.reclamar('c1'), 'Una conversación reclamada no se puede reclamar otra vez.').toThrow(ConflictException);
    expect(() => servicio.reclamar('c1')).toThrow('Ya hay una respuesta en curso');
  });

  it('otra conversación no se ve afectada', () => {
    const servicio = new ConversacionesService();

    servicio.reclamar('c1');

    expect(() => servicio.reclamar('c2'), 'Cada conversación se reclama por separado.').not.toThrow();
  });

  it('al liberarla se puede reclamar de nuevo', () => {
    const servicio = new ConversacionesService();

    servicio.reclamar('c1');
    servicio.liberar('c1');

    expect(() => servicio.reclamar('c1'), 'liberar() debería dejar la conversación libre.').not.toThrow();
  });

  it('liberar una conversación que no estaba reclamada no falla', () => {
    expect(() => new ConversacionesService().liberar('nunca')).not.toThrow();
  });
});
