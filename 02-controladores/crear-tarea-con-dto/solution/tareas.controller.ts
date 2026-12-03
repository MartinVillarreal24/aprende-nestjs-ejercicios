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

  @Post()
  crear(@Body() datos: CrearTareaDto): Tarea {
    return {
      id: this.siguienteId++,
      titulo: datos.titulo,
      horas: datos.horas,
      hecha: false,
    };
  }
}
