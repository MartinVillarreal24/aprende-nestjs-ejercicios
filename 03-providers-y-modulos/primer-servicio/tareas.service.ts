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
    return { id: 0, titulo, hecha: false };
  }

  listar(): Tarea[] {
    return [];
  }

  completar(id: number): Tarea | undefined {
    return undefined;
  }
}
