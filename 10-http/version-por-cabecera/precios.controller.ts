import { Controller, Get } from '@nestjs/common';

// Exercise: the app uses header versioning (`X-API-Version`).
// 1. PreciosController answers `GET /precios` for versions 1 and 2 with the same method.
// 2. `GET /precios/descuentos` exists only in version 2.
// 3. EstadoController answers `GET /estado` whatever version the request asks for (or none).
@Controller('precios')
export class PreciosController {
  @Get()
  listar(): string[] {
    return ['pan: 2', 'leche: 3'];
  }

  @Get('descuentos')
  descuentos(): string[] {
    return ['pan: -10%'];
  }
}

@Controller('estado')
export class EstadoController {
  @Get()
  estado(): { ok: boolean } {
    return { ok: true };
  }
}
