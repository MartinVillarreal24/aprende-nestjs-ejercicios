import { Controller, Get, Param } from '@nestjs/common';

@Controller('equipos')
export class LigaController {
  @Get(':equipo')
  equipo(@Param('equipo') equipo: string): { equipo: string } {
    return { equipo };
  }

  @Get(':equipo/jugadores/:numero')
  jugador(
    @Param('equipo') equipo: string,
    @Param('numero') numero: string,
  ): { equipo: string; numero: number } {
    return { equipo, numero: Number(numero) };
  }
}
