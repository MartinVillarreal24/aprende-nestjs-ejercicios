import { Injectable } from '@nestjs/common';

@Injectable()
export class HashService {
  // TODO: store a salted scrypt hash as "<salt hex>:<key hex>" instead of the password itself.
  async hash(password: string): Promise<string> {
    return password;
  }

  // TODO: hash the candidate with the stored salt and compare in constant time.
  async verify(password: string, stored: string): Promise<boolean> {
    return password === stored;
  }
}
