import { RedisContext } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { AvisosController } from './avisos.js';

// No Redis here: a handler is a plain method, and its context can be built by hand.
describe('micro-redis-canal', () => {
  it('guarda el canal junto con el texto', () => {
    const controlador = new AvisosController();
    controlador.recibir('hola', new RedisContext(['avisos.correo']));
    controlador.recibir('urgente', new RedisContext(['avisos.sms']));
    expect(controlador.recibidos, 'Cada aviso debería guardarse como "<canal>: <texto>".').toEqual(['avisos.correo: hola', 'avisos.sms: urgente']);
  });

  it('ignora los canales de depuración', () => {
    const controlador = new AvisosController();
    controlador.recibir('detalle', new RedisContext(['avisos.debug']));
    controlador.recibir('hola', new RedisContext(['avisos.correo']));
    expect(controlador.recibidos, 'Los canales que terminan en ".debug" no deben guardarse.').toEqual(['avisos.correo: hola']);
  });
});
