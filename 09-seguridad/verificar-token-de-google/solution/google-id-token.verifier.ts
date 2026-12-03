import { ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { JwksClient, JwtError, JwtVerifier } from '@nestjs/authentication';

export interface GoogleOptions {
  clientIds: string[];
  jwksUrl: string;
  fetch?: typeof fetch;
}

export class GoogleIdTokenVerifier {
  private readonly verifier: JwtVerifier;

  constructor(options: GoogleOptions) {
    this.verifier = new JwtVerifier({
      jwks: new JwksClient(options.jwksUrl, { fetch: options.fetch }),
      algorithms: ['RS256'],
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: options.clientIds,
    });
  }

  async verify(credential: string) {
    try {
      const claims = await this.verifier.verify(credential);
      return { sub: String(claims.sub), email: String(claims.email ?? '') };
    } catch (error) {
      if (error instanceof JwtError) throw new UnauthorizedException('Token de Google no válido');
      throw new ServiceUnavailableException('No se pudo contactar con Google');
    }
  }
}
