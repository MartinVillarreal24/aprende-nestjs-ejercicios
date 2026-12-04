import { Injectable } from '@nestjs/common';

// Time comes from a provider so a test can replace it.
@Injectable()
export class Clock {
  now(): number {
    return Date.now();
  }
}
