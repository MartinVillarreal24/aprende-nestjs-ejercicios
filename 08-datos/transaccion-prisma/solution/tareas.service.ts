import { Injectable, NotFoundException } from '@nestjs/common';

// What Prisma would generate for the Tarea model (reduced version).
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
  // Run `trabajo` as a transaction: if it throws, everything is rolled back.
  abstract $transaction<T>(trabajo: (tx: Transaccion) => Promise<T>): Promise<T>;
}

@Injectable()
export class TareasService {
  constructor(private readonly prisma: PrismaService) {}

  // Exercise: mark every task in the list as done. If any does not exist,
  // throw NotFoundException and NO task may stay marked.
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
