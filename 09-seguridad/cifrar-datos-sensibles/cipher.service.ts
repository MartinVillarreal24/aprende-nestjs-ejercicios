import { Injectable } from '@nestjs/common';

@Injectable()
export class CipherService {
  // The key has 32 bytes. In a real app it comes from configuration.
  constructor(private readonly key: Buffer) {}

  // TODO: encrypt with AES-256-GCM and a new random 12-byte IV every time.
  // Return base64url of iv (12 bytes) + auth tag (16 bytes) + encrypted data.
  encrypt(text: string): string {
    return Buffer.from(text, 'utf8').toString('base64url');
  }

  // TODO: the reverse. It must throw if the data was changed or the key is wrong.
  decrypt(payload: string): string {
    return Buffer.from(payload, 'base64url').toString('utf8');
  }
}
