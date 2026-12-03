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
      // TODO: accept only tokens issued by Google ('https://accounts.google.com' or
      // 'accounts.google.com') and meant for one of our clientIds.
    });
  }

  async verify(credential: string) {
    try {
      const claims = await this.verifier.verify(credential);
      return { sub: String(claims.sub), email: String(claims.email ?? '') };
    } catch (error) {
      // TODO: an invalid token (JwtError) is a 401 'Token de Google no válido'.
      // Anything else means the keys could not be downloaded: 503 'No se pudo contactar con Google'.
      throw error;
    }
  }
}
