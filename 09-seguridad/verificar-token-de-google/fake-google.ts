import { generateKeyPairSync } from 'node:crypto';
import { JwtSigner } from '@nestjs/authentication';

export const CLIENT_ID = 'mi-app.apps.googleusercontent.com';

// A stand-in for Google: it owns a key pair, publishes the public key the way Google's
// JWKS endpoint does, and signs ID tokens with the private one. No network is involved.
export class FakeGoogle {
  private readonly keys = generateKeyPairSync('rsa', { modulusLength: 2048 });
  readonly jwksUrl = 'https://fake-google.test/certs';
  readonly fetch: typeof fetch = async () =>
    Response.json({
      keys: [{ ...this.keys.publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' }],
    });

  idToken(
    claims: Record<string, unknown>,
    { issuer = 'https://accounts.google.com', audience = CLIENT_ID, issuedAt = Date.now() } = {},
  ) {
    return new JwtSigner({
      key: this.keys.privateKey,
      alg: 'RS256',
      kid: 'k1',
      issuer,
      audience,
      ttl: '1h',
      now: () => issuedAt,
    }).sign(claims);
  }
}
