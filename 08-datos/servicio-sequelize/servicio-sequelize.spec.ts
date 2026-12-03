import { NotFoundException } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Tarea, TareasService } from './tareas.js';

describe('servicio-sequelize: TareasService', () => {
  let moduleRef: TestingModule;
  let servicio: TareasService;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        SequelizeModule.forRoot({
          dialect: 'sqlite',
          storage: ':memory:',
          autoLoadModels: true,
          synchronize: true,
          logging: false,
        }),
        SequelizeModule.forFeature([Tarea]),
      ],
      providers: [TareasService],
    }).compile();
    await moduleRef.init();
    servicio = moduleRef.get(TareasService);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('crear() guarda la tarea y la devuelve con su id', async () => {
    const tarea = await servicio.crear('Aprender Sequelize');

    expect(tarea.id, 'crear() debería devolver la tarea guardada, con su id (1).').toBe(1);
    expect(tarea.hecha, 'La tarea nueva debería tener hecha en false.').toBe(false);
  });

  it('pendientes() devuelve solo las tareas sin hacer, por id', async () => {
    await servicio.crear('Primera');
    await servicio.crear('Segunda');
    await servicio.completar(1);

    const lista = await servicio.pendientes();

    expect(
      lista.map((t) => t.titulo),
      'pendientes() debería devolver solo "Segunda". Usa findAll con where y order.',
    ).toEqual(['Segunda']);
  });

  it('completar() marca la tarea o lanza NotFoundException', async () => {
    await servicio.crear('Regar');

    const tarea = await servicio.completar(1);

    expect(tarea.hecha, 'completar(1) debería devolver la tarea con hecha en true.').toBe(true);
    await expect(servicio.completar(9), 'completar(9) debería lanzar NotFoundException.').rejects.toBeInstanceOf(NotFoundException);
  });

  it('crearVarias() guarda todas o ninguna', async () => {
    await expect(servicio.crearVarias(['Buena', 'Otra']), 'crearVarias() con títulos válidos debería funcionar.').resolves.toBe(2);

    await expect(
      servicio.crearVarias(['Tercera', '']),
      'crearVarias() con un título vacío debería lanzar un Error.',
    ).rejects.toThrow();

    expect(
      (await servicio.pendientes()).map((t) => t.titulo),
      'Tras el error no debería haberse guardado "Tercera": usa this.sequelize.transaction() y pasa { transaction } a cada create().',
    ).toEqual(['Buena', 'Otra']);
  });
});
