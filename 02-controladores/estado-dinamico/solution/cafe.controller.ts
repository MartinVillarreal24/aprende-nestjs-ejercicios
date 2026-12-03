import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

@Controller('cafe')
export class CafeController {
  @Get()
  pedir(
    @Query('tipo') tipo: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): { tipo?: string; error?: string } {
    if (!tipo) {
      res.status(400);
      return { error: 'Falta el tipo de café' };
    }
    return { tipo };
  }
}
