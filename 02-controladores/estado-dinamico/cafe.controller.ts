import { Controller, Get } from '@nestjs/common';

@Controller('cafe')
export class CafeController {
  // Exercise: GET /cafe?tipo=latte responds 200 with { tipo: 'latte' }.
  // Without `tipo` it responds 400 with { error: 'Falta el tipo de café' }.
  // Set the status through the response object, but let Nest still send the returned value.
  @Get()
  pedir(): { tipo?: string; error?: string } {
    return { error: 'Falta el tipo de café' };
  }
}
