import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  // TODO: let @Public() routes through; otherwise read the "Authorization: Bearer <token>"
  // header, verify it with the JwtService, save the payload in request.user and answer true.
  // Anything wrong (no header, another scheme, a bad or expired token): UnauthorizedException.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    return true;
  }
}
