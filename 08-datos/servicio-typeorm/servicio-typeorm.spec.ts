import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Tarea, TareasService } from './tareas.js';

describe('servicio-typeorm: TareasService', () => {
  let moduleRef: TestingModule;
  let servicio: TareasService;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Tarea],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Tarea]),
      ],
      providers: [TareasService],
    }).compile();
    await moduleRef.init();
    servicio = moduleRef.get(TareasService);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('crear() guarda la tarea y devuelve su id', async () => {
    const tarea = await servicio.crear('Aprender TypeORM');

    expect(tarea.id, 'crear() debería devolver la tarea guardada, con su id (1).').toBe(1);
    expect(tarea.hecha, 'La tarea nueva debería tener hecha en false.').toBe(false);
  });

  it('pendientes() devuelve solo las tareas sin hacer, por id', async () => {
    const primera = await servicio.crear('Primera');
    await servicio.crear('Segunda');
    await servicio.completar(primera.id);

    const lista = await servicio.pendientes();

    expect(
      lista.map((t) => t.titulo),
      'pendientes() debería devolver solo "Segunda". Usa find() con where y order.',
    ).toEqual(['Segunda']);
  });

  it('completar() marca la tarea y falla si no existe', async () => {
    const { id } = await servicio.crear('Regar');

    const hecha = await servicio.completar(id);

    expect(hecha.hecha, 'completar() debería devolver la tarea con hecha en true.').toBe(true);
    await expect(
      servicio.completar(99),
      'completar(99) debería lanzar NotFoundException.',
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('contar() cuenta todas las tareas', async () => {
    await servicio.crear('Una');
    await servicio.crear('Dos');

    expect(await servicio.contar(), 'contar() debería devolver 2.').toBe(2);
  });
});
