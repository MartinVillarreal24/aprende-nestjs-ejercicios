import { Injectable, NotFoundException } from '@nestjs/common';

// Lo que Prisma generaría para el modelo Tarea (versión reducida).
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

// En un proyecto real, PrismaService extiende PrismaClient. Aquí es solo
// el contrato que usa el servicio; las pruebas lo sustituyen por un doble.
export abstract class PrismaService {
  abstract readonly tarea: TareaDelegate;
}

@Injectable()
export class TareasService {
  constructor(private readonly prisma: PrismaService) {}

  // Guarda una tarea nueva y la devuelve.
  async crear(titulo: string): Promise<Tarea> {
    return this.prisma.tarea.create({ data: { titulo } });
  }

  // Las tareas sin hacer, ordenadas por id ascendente.
  async pendientes(): Promise<Tarea[]> {
    return this.prisma.tarea.findMany({
      where: { hecha: false },
      orderBy: { id: 'asc' },
    });
  }

  // Las `cuantas` tareas con el id más alto, la más nueva primero.
  async recientes(cuantas: number): Promise<Tarea[]> {
    return this.prisma.tarea.findMany({ orderBy: { id: 'desc' }, take: cuantas });
  }

  // Marca la tarea como hecha y la devuelve.
  // Si no existe, lanza NotFoundException.
  async completar(id: number): Promise<Tarea> {
    const existe = await this.prisma.tarea.findUnique({ where: { id } });
    if (!existe) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    return this.prisma.tarea.update({ where: { id }, data: { hecha: true } });
  }
}
