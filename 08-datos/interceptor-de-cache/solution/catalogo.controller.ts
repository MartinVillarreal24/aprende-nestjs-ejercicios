import { CACHE_MANAGER, CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/cache-manager';
import { Controller, Get, HttpCode, Inject, Post, UseInterceptors } from '@nestjs/common';
import type { Cache } from 'cache-manager';

let consultas = 0;

// Haz que GET /catalogo se guarde en la caché:
//  - activa el CacheInterceptor en el controlador (o en la ruta),
//  - usa la clave fija 'catalogo' con @CacheKey,
//  - y que dure 60 segundos con @CacheTTL (en milisegundos).
// Después, haz que POST /catalogo/recargar borre esa clave.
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
