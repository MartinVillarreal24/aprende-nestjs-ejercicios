import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { CipherService } from './cipher.service.js';

describe('cifrar-datos-sensibles', () => {
  const service = new CipherService(randomBytes(32));

  it('descifra lo que cifró', () => {
    const payload = service.encrypt('saldo: 100');

    expect(payload, 'El texto cifrado no debe contener el original.').not.toContain('saldo');
    expect(service.decrypt(payload), 'decrypt debería devolver el texto original.').toBe('saldo: 100');
  });

  it('cifra dos veces el mismo texto de forma distinta', () => {
    expect(service.encrypt('hola'), 'Usa un IV nuevo y aleatorio (randomBytes(12)) en cada cifrado.').not.toBe(service.encrypt('hola'));
  });

  it('se niega a descifrar con otra clave', () => {
    const other = new CipherService(randomBytes(32));

    expect(() => other.decrypt(service.encrypt('secreto')), 'Con otra clave decrypt debería lanzar un error.').toThrow();
  });

  it('detecta datos manipulados', () => {
    const data = Buffer.from(service.encrypt('saldo: 100'), 'base64url');
    data[data.length - 1] ^= 1;

    expect(() => service.decrypt(data.toString('base64url')), 'Si alguien cambia un byte, decrypt debería lanzar un error (GCM autentica los datos).').toThrow();
  });
});
