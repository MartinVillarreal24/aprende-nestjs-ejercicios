import { Controller, Get } from '@nestjs/common';
import { TareasService } from './tareas.service.js';

// Exercise: this is what `nest g controller tareas` leaves you.
// Inject TareasService and answer GET /tareas with the list it returns.
@Controller('tareas')
export class TareasController {
  constructor(private readonly tareasService: TareasService) {}

  @Get()
  listar(): string[] {
    return this.tareasService.listar();
  }
}
