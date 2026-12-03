import { Controller, Get } from '@nestjs/common';

// Simulates a slow lookup, like a call to a database or to another service.
function leerTemperatura(ciudad: string): Promise<number> {
  const grados: Record<string, number> = { Lima: 21, Madrid: 14 };
  return new Promise((resolve) => setTimeout(() => resolve(grados[ciudad] ?? 0), 50));
}

@Controller('clima')
export class ClimaController {
  @Get('lima')
  async lima(): Promise<{ ciudad: string; grados: number }> {
    const grados = await leerTemperatura('Lima');
    return { ciudad: 'Lima', grados };
  }
}
