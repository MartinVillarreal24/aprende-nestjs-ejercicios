import { Body, Controller, Post } from '@nestjs/common';
import { CrearTareaDto } from './crear-tarea.dto.js';

export interface Tarea {
  id: number;
  titulo: string;
  horas: number;
  hecha: boolean;
}

@Controller('tareas')
export class TareasController {
  private siguienteId = 1;

  // Exercise 2: receive the body typed with CrearTareaDto and respond with the new task:
  // { id, titulo, horas, hecha: false }. Ids go 1, 2, 3... in creation order.
  @Post()
  crear(): Tarea {
    return { id: 0, titulo: '', horas: 0, hecha: false };
  }
}
