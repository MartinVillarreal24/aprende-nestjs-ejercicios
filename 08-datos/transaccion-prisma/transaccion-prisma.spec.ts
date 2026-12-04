import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PrismaService, TareasService, type Tarea, type TareaDelegate, type Transaccion } from './tareas.service.js';

// A fake "Prisma": $transaction keeps a copy and restores it if there is an error.
class PrismaFalso extends PrismaService {
  filas: Tarea[] = [
    { id: 1, titulo: 'Una', hecha: false },
    { id: 2, titulo: 'Dos', hecha: false },
  ];
  tarea: TareaDelegate = {
    findUnique: async ({ where }) => this.filas.find((f) => f.id === where.id) ?? null,
    update: async ({ where, data }) => {
      const fila = this.filas.find((f) => f.id === where.id)!;
      Object.assign(fila, data);
      return fila;
    },
  };

  async $transaction<T>(trabajo: (tx: Transaccion) => Promise<T>): Promise<T> {
    const copia = this.filas.map((fila) => ({ ...fila }));
    try {
      return await trabajo(this);
    } catch (error) {
      this.filas = copia;
      throw error;
    }
  }
}

describe('transaccion-prisma: $transaction', () => {
  let prisma: PrismaFalso;
  let servicio: TareasService;

  beforeEach(async () => {
    prisma = new PrismaFalso();
    const moduleRef = await Test.createTestingModule({
      providers: [TareasService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    servicio = moduleRef.get(TareasService);
  });

  it('completa todas las tareas de la lista', async () => {
    const resultado = await servicio.completarVarias([1, 2]);

    expect(resultado.map((t) => t.hecha), 'completarVarias([1, 2]) debería devolver las dos tareas con hecha en true.').toEqual([true, true]);
  });

  it('si una tarea no existe, ninguna queda marcada', async () => {
    await expect(
      servicio.completarVarias([1, 99]),
      'completarVarias([1, 99]) debería lanzar NotFoundException: la tarea 99 no existe.',
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(
      prisma.filas.map((f) => f.hecha),
      'La tarea 1 no debería haber quedado marcada: haz todo dentro de this.prisma.$transaction(async (tx) => ...) y usa tx en lugar de this.prisma.',
    ).toEqual([false, false]);
  });
});
