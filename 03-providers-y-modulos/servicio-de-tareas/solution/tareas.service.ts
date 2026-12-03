import { Injectable } from '@nestjs/common';

export interface Tarea {
  id: number;
  titulo: string;
  hecha: boolean;
}

// Exercise: keep the tasks in memory. Each new task gets the next id (1, 2, 3...)
// and starts as not done.
@Injectable()
export class TareasService {
  private readonly tareas: Tarea[] = [];

  agregar(titulo: string): Tarea {
    const tarea = { id: this.tareas.length + 1, titulo, hecha: false };
    this.tareas.push(tarea);
    return tarea;
  }

  listar(): Tarea[] {
    return this.tareas;
  }

  completar(id: number): Tarea | undefined {
    const tarea = this.tareas.find((t) => t.id === id);
    if (tarea) {
      tarea.hecha = true;
    }
    return tarea;
  }
}
