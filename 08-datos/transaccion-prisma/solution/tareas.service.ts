import { Injectable, NotFoundException } from '@nestjs/common';

// Lo que Prisma generaría para el modelo Tarea (versión reducida).
export interface Tarea {
  id: number;
  titulo: string;
  hecha: boolean;
}

export interface TareaDelegate {
  findUnique(args: { where: { id: number } }): Promise<Tarea | null>;
  update(args: { where: { id: number }; data: { hecha: boolean } }): Promise<Tarea>;
}

export interface Transaccion {
  tarea: TareaDelegate;
}

export abstract class PrismaService implements Transaccion {
  abstract readonly tarea: TareaDelegate;
  // Ejecuta `trabajo` como una transacción: si lanza un error, se deshace todo.
  abstract $transaction<T>(trabajo: (tx: Transaccion) => Promise<T>): Promise<T>;
}

@Injectable()
export class TareasService {
  constructor(private readonly prisma: PrismaService) {}

  // Marca como hechas todas las tareas de la lista. Si alguna no existe,
  // lanza NotFoundException y NINGUNA tarea debe quedar marcada.
  async completarVarias(ids: number[]): Promise<Tarea[]> {
    return this.prisma.$transaction(async (tx) => {
      const resultado: Tarea[] = [];
      for (const id of ids) {
        const existe = await tx.tarea.findUnique({ where: { id } });
        if (!existe) {
          throw new NotFoundException(`La tarea ${id} no existe`);
        }
        resultado.push(await tx.tarea.update({ where: { id }, data: { hecha: true } }));
      }
      return resultado;
    });
  }
}
