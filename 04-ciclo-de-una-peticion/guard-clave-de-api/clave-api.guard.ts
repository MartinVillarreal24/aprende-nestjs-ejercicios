import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ClaveApiGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // Exercise: no X-Api-Key header -> throw UnauthorizedException; wrong key -> return false; key "secreta" -> true
    return true;
  }
}
