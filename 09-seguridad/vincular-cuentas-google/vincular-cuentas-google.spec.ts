import { describe, expect, it } from 'vitest';
import { decide } from './decide.js';

describe('vincular-cuentas-google', () => {
  const profile = { sub: '1111', email: 'ana@gmail.com', emailVerified: true };

  it('entra directamente si la cuenta de Google ya está vinculada', () => {
    const identities = new Map([['google:1111', 'u7']]);

    expect(decide(profile, identities, new Set()), 'Una cuenta vinculada inicia sesión con su usuario.').toEqual({ action: 'sign-in', userId: 'u7' });
  });

  it('busca por sub, no por email', () => {
    // Same email, another Google account: it is NOT the same person.
    const identities = new Map([['google:9999', 'u7']]);

    expect(decide(profile, identities, new Set()), 'Un sub distinto es otra cuenta, aunque el email coincida.').toEqual({ action: 'create' });
  });

  it('crea una cuenta nueva para quien no existe', () => {
    expect(decide(profile, new Map(), new Set(['otra@ejemplo.com'])), 'Una persona nueva con email verificado se crea.').toEqual({ action: 'create' });
  });

  it('no se fía de un email que Google no verificó', () => {
    expect(decide({ ...profile, emailVerified: false }, new Map(), new Set()), 'Con el email sin verificar la respuesta es "unverified".').toEqual({ action: 'unverified' });
    expect(decide({ ...profile, emailVerified: false }, new Map(), new Set(['ana@gmail.com'])), 'Sin verificar, ni siquiera se ofrece vincular.').toEqual({ action: 'unverified' });
  });

  it('pide vincular cuando el email ya tiene cuenta', () => {
    expect(decide(profile, new Map(), new Set(['ana@gmail.com'])), 'Si el email ya está registrado hay que pedir "link-required", no fusionar.').toEqual({ action: 'link-required' });
  });
});
