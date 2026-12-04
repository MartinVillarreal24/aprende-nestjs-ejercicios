import { CACHE_MANAGER, CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/cache-manager';
import { Controller, Get, HttpCode, Inject, Post, UseInterceptors } from '@nestjs/common';
import type { Cache } from 'cache-manager';

let consultas = 0;

// Exercise: make GET /catalogo be stored in the cache:
//  - enable the CacheInterceptor on the controller (or on the route),
//  - use the fixed key 'catalogo' with @CacheKey,
//  - and keep it for 60 seconds with @CacheTTL (in milliseconds).
// Then make POST /catalogo/recargar delete that key.
@Controller('catalogo')
@UseInterceptors(CacheInterceptor)
export class CatalogoController {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  @Get()
  @CacheKey('catalogo')
  @CacheTTL(60_000)
  catalogo() {
    consultas++;
    return { consulta: consultas };
  }

  @Post('recargar')
  @HttpCode(204)
  async recargar() {
    await this.cache.del('catalogo');
  }
}

export function reiniciarContador() {
  consultas = 0;
}
