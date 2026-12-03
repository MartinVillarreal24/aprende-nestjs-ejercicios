import { UseGuards } from '@nestjs/common';
import { Extensions, Query, Resolver } from '@nestjs/graphql';
import { RolGuard } from './rol.guard.js';

@Resolver()
@UseGuards(RolGuard)
export class SecretosResolver {
  @Query(() => String)
  publico(): string {
    return 'para todos';
  }

  @Query(() => String)
  @Extensions({ rol: 'admin' })
  secreto(): string {
    return 'la clave';
  }
}
