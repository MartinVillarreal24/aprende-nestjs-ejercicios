import { Controller, Get } from '@nestjs/common';

// Simulates a slow lookup, like a call to a database or to another service.
function leerTemperatura(ciudad: string): Promise<number> {
  const grados: Record<string, number> = { Lima: 21, Madrid: 14 };
  return new Promise((resolve) => setTimeout(() => resolve(grados[ciudad] ?? 0), 50));
}

@Controller('clima')
export class ClimaController {
  // Exercise: make this handler asynchronous so that GET /clima/lima responds with
  // { ciudad: 'Lima', grados: 21 }, using the value that leerTemperatura('Lima') resolves to.
  @Get('lima')
  lima(): { ciudad: string; grados: number } {
    return { ciudad: 'Lima', grados: 0 };
  }
}
