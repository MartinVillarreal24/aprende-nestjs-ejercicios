import { describe, expect, it } from 'vitest';
import { HashService } from './hash.service.js';

describe('hash-con-sal', () => {
  const service = new HashService();

  it('no guarda la contraseña tal cual', async () => {
    const stored = await service.hash('secreto123');

    expect(stored, 'El hash no debe contener la contraseña original.').not.toContain('secreto123');
    expect(stored, 'El formato esperado es "<sal en hex>:<clave en hex>".').toMatch(/^[0-9a-f]+:[0-9a-f]+$/);
    expect(stored.split(':')[0], 'La sal debería tener 16 bytes (32 caracteres en hexadecimal).').toHaveLength(32);
  });

  it('usa una sal distinta cada vez', async () => {
    const first = await service.hash('secreto123');
    const second = await service.hash('secreto123');

    expect(first, 'Dos hashes de la misma contraseña deben ser distintos: usa una sal aleatoria con randomBytes.').not.toBe(second);
  });

  it('verifica la contraseña correcta y rechaza la incorrecta', async () => {
    const stored = await service.hash('secreto123');

    expect(await service.verify('secreto123', stored), 'verify debería aceptar la contraseña correcta.').toBe(true);
    expect(await service.verify('Secreto123', stored), 'verify debería rechazar una contraseña distinta.').toBe(false);
    expect(await service.verify('', stored), 'verify debería rechazar una contraseña vacía.').toBe(false);
  });
});
