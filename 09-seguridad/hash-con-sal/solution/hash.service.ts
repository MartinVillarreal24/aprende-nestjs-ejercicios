import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

@Injectable()
export class HashService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
    return `${salt.toString('hex')}:${key.toString('hex')}`;
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const [salt, key] = stored.split(':');
    const expected = Buffer.from(key, 'hex');
    const actual = (await scryptAsync(
      password,
      Buffer.from(salt, 'hex'),
      expected.length,
    )) as Buffer;
    return timingSafeEqual(actual, expected);
  }
}
