import { Controller, Delete, HttpCode, HttpStatus, Post } from '@nestjs/common';

@Controller('reservas')
export class ReservasController {
  @Post('encolar')
  @HttpCode(HttpStatus.ACCEPTED)
  encolar(): string {
    return 'Tu reserva se procesará pronto';
  }

  @Delete(':id')
  @HttpCode(204)
  borrar(): void {}
}
