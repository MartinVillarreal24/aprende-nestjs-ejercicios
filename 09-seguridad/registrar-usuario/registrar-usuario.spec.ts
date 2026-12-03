import { PasswordHasher } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import { CredentialsService } from './credentials.service.js';

// A cheap hasher: the real one is deliberately slow.
const newService = () => {
  const hasher = new PasswordHasher({ logN: 10 });
  return { hasher, service: new CredentialsService(hasher) };
};

describe('registrar-usuario', () => {
  it('guarda un hash, no la contraseña', async () => {
    const { service } = newService();
    await service.register('ana@ejemplo.com', 'secreto123');

    const stored = service.storedHashOf('ana@ejemplo.com');
    expect(stored, 'Debe guardarse algo.').toBeDefined();
    expect(stored, 'Nunca guardes la contraseña tal cual: usa hasher.hash().').not.toContain('secreto123');
    expect(stored, 'El hash de PasswordHasher empieza por $scrypt$.').toMatch(/^\$scrypt\$/);
  });

  it('no registra dos veces el mismo email', async () => {
    const { service } = newService();
    await service.register('ana@ejemplo.com', 'secreto123');

    expect(await service.register('ana@ejemplo.com', 'otra'), 'Un email repetido debería devolver null.').toBeNull();
  });

  it('reconoce la contraseña correcta y rechaza las demás', async () => {
    const { service } = newService();
    await service.register('ana@ejemplo.com', 'secreto123');

    expect(await service.verify('ana@ejemplo.com', 'secreto123'), 'Con la contraseña correcta devuelve el usuario.').toEqual({ id: '1', email: 'ana@ejemplo.com' });
    expect(await service.verify('ana@ejemplo.com', 'mala'), 'Con una contraseña incorrecta devuelve null.').toBeNull();
    expect(await service.verify('nadie@ejemplo.com', 'secreto123'), 'Un email desconocido devuelve null.').toBeNull();
  });

  it('tarda igual con un email desconocido', async () => {
    const { hasher, service } = newService();
    const verify = vi.spyOn(hasher, 'verify');

    await service.verify('nadie@ejemplo.com', 'cualquiera');

    expect(verify, 'Llama siempre a hasher.verify, aunque el email no exista (pásale undefined como hash).').toHaveBeenCalledOnce();
    expect(verify.mock.calls[0][1], 'Con un email desconocido el hash guardado es undefined.').toBeUndefined();
  });
});
