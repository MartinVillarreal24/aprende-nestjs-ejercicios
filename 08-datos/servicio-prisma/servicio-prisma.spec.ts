import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PrismaService, TareasService, type Tarea, type TareaDelegate } from './tareas.service.js';

// A fake "Prisma" that stores the tasks in an array and understands the basics.
class PrismaFalso extends PrismaService {
  filas: Tarea[] = [];
  tarea: TareaDelegate = {
    findMany: async ({ where, orderBy, take } = {}) => {
      let lista = this.filas.filter((fila) =>
        Object.entries(where ?? {}).every(([campo, valor]) => fila[campo as keyof Tarea] === valor),
      );
      if (orderBy) {
        lista = [...lista].sort((a, b) => (orderBy.id === 'asc' ? a.id - b.id : b.id - a.id));
      }
      return take === undefined ? lista : lista.slice(0, take);
    },
    findUnique: async ({ where }) => this.filas.find((fila) => fila.id === where.id) ?? null,
    create: async ({ data }) => {
      const fila = { id: this.filas.length + 1, titulo: data.titulo, hecha: false };
      this.filas.push(fila);
      return fila;
    },
    update: async ({ where, data }) => {
      const fila = this.filas.find((f) => f.id === where.id)!;
      Object.assign(fila, data);
      return fila;
    },
  };
}

describe('servicio-prisma: TareasService con un Prisma falso', () => {
  let prisma: PrismaFalso;
  let servicio: TareasService;

  beforeEach(async () => {
    prisma = new PrismaFalso();
    const moduleRef = await Test.createTestingModule({
      providers: [TareasService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    servicio = moduleRef.get(TareasService);
  });

  it('crear() guarda la tarea y la devuelve', async () => {
    const tarea = await servicio.crear('Aprender Prisma');

    expect(tarea, 'crear() debería devolver la tarea creada: id 1, el título y hecha en false.').toEqual({
      id: 1,
      titulo: 'Aprender Prisma',
      hecha: false,
    });
  });

  it('pendientes() devuelve las tareas sin hacer por id', async () => {
    prisma.filas = [
      { id: 1, titulo: 'Hecha', hecha: true },
      { id: 2, titulo: 'Segunda', hecha: false },
      { id: 3, titulo: 'Tercera', hecha: false },
    ];

    const lista = await servicio.pendientes();

    expect(
      lista.map((t) => t.titulo),
      'pendientes() debería devolver "Segunda" y "Tercera". Usa findMany con where y orderBy.',
    ).toEqual(['Segunda', 'Tercera']);
  });

  it('recientes() devuelve las últimas tareas, la más nueva primero', async () => {
    prisma.filas = [1, 2, 3, 4].map((id) => ({ id, titulo: `Tarea ${id}`, hecha: false }));

    const lista = await servicio.recientes(2);

    expect(
      lista.map((t) => t.id),
      'recientes(2) debería devolver las tareas 4 y 3. Usa orderBy con "desc" y take.',
    ).toEqual([4, 3]);
  });

  it('completar() marca la tarea o lanza NotFoundException', async () => {
    prisma.filas = [{ id: 1, titulo: 'Regar', hecha: false }];

    const tarea = await servicio.completar(1);

    expect(tarea.hecha, 'completar(1) debería devolver la tarea con hecha en true.').toBe(true);
    await expect(
      servicio.completar(7),
      'completar(7) debería lanzar NotFoundException porque la tarea no existe.',
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
