import { Controller, Delete, Post } from '@nestjs/common';

@Controller('reservas')
export class ReservasController {
  // Exercise 1: this route only queues the work, so it must answer 202 Accepted.
  @Post('encolar')
  encolar(): string {
    return 'Tu reserva se procesará pronto';
  }

  // Exercise 2: after deleting there is nothing to return, so it must answer 204 No Content.
  @Delete(':id')
  borrar(): void {}
}
