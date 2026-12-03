import { ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { CLIENT_ID, FakeGoogle } from './fake-google.js';
import { GoogleIdTokenVerifier } from './google-id-token.verifier.js';

describe('verificar-token-de-google', () => {
  const google = new FakeGoogle();
  const verifier = new GoogleIdTokenVerifier({
    clientIds: [CLIENT_ID],
    jwksUrl: google.jwksUrl,
    fetch: google.fetch,
  });
  const claims = { sub: '1111', email: 'ana@gmail.com' };

  it('acepta un token de Google para nuestra aplicación', async () => {
    expect(await verifier.verify(google.idToken(claims)), 'Un token válido debería devolver { sub, email }.').toEqual(claims);
    expect(
      await verifier.verify(google.idToken(claims, { issuer: 'accounts.google.com' })),
      'Google también usa "accounts.google.com" como emisor.',
    ).toEqual(claims);
  });

  it('rechaza un token emitido por otro', async () => {
    await expect(
      verifier.verify(google.idToken(claims, { issuer: 'https://evil.example' })),
      'Un emisor que no es Google debería dar 401: configura la opción issuer.',
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza un token pensado para otra aplicación', async () => {
    await expect(
      verifier.verify(google.idToken(claims, { audience: 'otra-app.apps.googleusercontent.com' })),
      'Un token con otra audiencia debería dar 401: configura la opción audience con nuestros clientIds.',
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza un token caducado o con la firma de otro', async () => {
    await expect(verifier.verify(google.idToken(claims, { issuedAt: Date.now() - 2 * 3600_000 })), 'Un token caducado debería dar 401.').rejects.toBeInstanceOf(UnauthorizedException);
    await expect(verifier.verify(new FakeGoogle().idToken(claims)), 'Una firma que no es la de Google debería dar 401.').rejects.toBeInstanceOf(UnauthorizedException);
    await expect(verifier.verify('no-es-un-token'), 'Un texto cualquiera debería dar 401.').rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('responde 503 si no puede descargar las claves de Google', async () => {
    const down = new GoogleIdTokenVerifier({
      clientIds: [CLIENT_ID],
      jwksUrl: google.jwksUrl,
      fetch: async () => new Response('caído', { status: 500 }),
    });

    await expect(down.verify(google.idToken(claims)), 'Si Google no responde no es culpa del token: 503, para que el cliente reintente.').rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
