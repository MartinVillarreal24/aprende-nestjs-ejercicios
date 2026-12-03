import { EventEmitter2, EventEmitterModule } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { BienvenidaOyente, UsuarioRegistradoEvent, UsuariosService } from './registro.js';

describe('evento-de-registro', () => {
  let usuarios: UsuariosService;
  let oyente: BienvenidaOyente;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [UsuariosService, BienvenidaOyente],
    }).compile();
    await moduleRef.init();
    usuarios = moduleRef.get(UsuariosService);
    oyente = moduleRef.get(BienvenidaOyente);
  });

  it('registrar() sigue devolviendo el usuario creado', () => {
    const usuario = usuarios.registrar('Ana', 'ana@ejemplo.test');

    expect(usuario, 'registrar() debería devolver el usuario con su id, nombre y email.').toEqual({
      id: 1,
      nombre: 'Ana',
      email: 'ana@ejemplo.test',
    });
  });

  it('el oyente recibe el evento cuando se registra un usuario', () => {
    usuarios.registrar('Ana', 'ana@ejemplo.test');
    usuarios.registrar('Luis', 'luis@ejemplo.test');

    expect(
      oyente.bienvenidos,
      'Tras registrar a Ana y a Luis, el oyente debería haber recibido los dos eventos "usuario.registrado". ¿Emites el evento en registrar() y decoras el método del oyente con @OnEvent?',
    ).toEqual(['Ana', 'Luis']);
  });

  it('el evento lleva un UsuarioRegistradoEvent con el email', async () => {
    const recibidos: unknown[] = [];
    const moduleRef = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [UsuariosService],
    }).compile();
    await moduleRef.init();
    moduleRef.get(EventEmitter2).on('usuario.registrado', (evento: unknown) => recibidos.push(evento));

    moduleRef.get(UsuariosService).registrar('Ana', 'ana@ejemplo.test');

    expect(recibidos, 'Debería emitirse un único evento "usuario.registrado".').toHaveLength(1);
    expect(recibidos[0], 'La carga del evento debería ser un UsuarioRegistradoEvent.').toBeInstanceOf(UsuarioRegistradoEvent);
    expect(recibidos[0], 'El evento debería llevar el nombre y el email del usuario.').toMatchObject({
      nombre: 'Ana',
      email: 'ana@ejemplo.test',
    });
  });
});
