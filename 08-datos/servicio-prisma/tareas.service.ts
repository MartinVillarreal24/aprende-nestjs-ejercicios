import { Injectable, NotFoundException } from '@nestjs/common';

// What Prisma would generate for the Tarea model (reduced version).
export interface Tarea {
  id: number;
  titulo: string;
  hecha: boolean;
}

export interface TareaDelegate {
  findMany(args?: {
    where?: Partial<Tarea>;
    orderBy?: { id: 'asc' | 'desc' };
    take?: number;
  }): Promise<Tarea[]>;
  findUnique(args: { where: { id: number } }): Promise<Tarea | null>;
  create(args: { data: { titulo: string } }): Promise<Tarea>;
  update(args: { where: { id: number }; data: Partial<Omit<Tarea, 'id'>> }): Promise<Tarea>;
}

// In a real project PrismaService extends PrismaClient. Here it is only
// the contract the service uses; the tests replace it with a test double.
export abstract class PrismaService {
  abstract readonly tarea: TareaDelegate;
}

@Injectable()
export class TareasService {
  constructor(private readonly prisma: PrismaService) {}

  // Exercise: save a new task and return it.
  async crear(titulo: string): Promise<Tarea> {
    throw new Error('Pendiente: implementa crear()');
  }

  // Exercise: the tasks that are not done, ordered by id ascending.
  async pendientes(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa pendientes()');
  }

  // Exercise: the `cuantas` tasks with the highest id, newest first.
  async recientes(cuantas: number): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa recientes()');
  }

  // Exercise: mark the task as done and return it.
  // If it does not exist, throw NotFoundException.
  async completar(id: number): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }
}
