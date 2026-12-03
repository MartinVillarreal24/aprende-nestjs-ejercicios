import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MikroORM, SqliteDriver } from '@mikro-orm/sqlite';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Tarea, TareasService } from './tareas.js';

describe('servicio-mikro: TareasService', () => {
  let moduleRef: TestingModule;
  let servicio: TareasService;
  let orm: MikroORM;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MikroOrmModule.forRoot({
          driver: SqliteDriver,
          dbName: ':memory:',
          entities: [Tarea],
          metadataProvider: ReflectMetadataProvider,
          allowGlobalContext: true,
        }),
        MikroOrmModule.forFeature([Tarea]),
      ],
      providers: [TareasService],
    }).compile();
    await moduleRef.init();
    orm = moduleRef.get(MikroORM);
    await orm.schema.create();
    servicio = moduleRef.get(TareasService);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  async function enBaseDeDatos() {
    const em = orm.em.fork();
    return em.find(Tarea, {}, { orderBy: { id: 'asc' } });
  }

  it('crear() guarda la tarea en la base de datos', async () => {
    const tarea = await servicio.crear('Aprender MikroORM');

    expect(tarea.id, 'crear() debería devolver la tarea ya guardada, con su id (1). ¿Llamaste a em.flush()?').toBe(1);
    expect((await enBaseDeDatos()).map((t) => t.titulo), 'La tarea debería estar guardada en la base de datos.').toEqual(['Aprender MikroORM']);
  });

  it('pendientes() devuelve las tareas sin hacer por id', async () => {
    await servicio.crear('Primera');
    await servicio.crear('Segunda');
    await servicio.completar(1);

    const lista = await servicio.pendientes();

    expect(lista.map((t) => t.titulo), 'pendientes() debería devolver solo "Segunda".').toEqual(['Segunda']);
  });

  it('completar() guarda el cambio o lanza NotFoundException', async () => {
    await servicio.crear('Regar');

    await servicio.completar(1);

    expect((await enBaseDeDatos())[0]?.hecha, 'El cambio debería quedar guardado: cambia la propiedad y llama a em.flush().').toBe(true);
    await expect(servicio.completar(9), 'completar(9) debería lanzar NotFoundException.').rejects.toBeInstanceOf(NotFoundException);
  });

  it('crearVarias() guarda todas o ninguna', async () => {
    await expect(servicio.crearVarias(['Buena', 'Otra']), 'crearVarias() con títulos válidos debería funcionar.').resolves.toBe(2);

    await expect(
      servicio.crearVarias(['Tercera', '']),
      'crearVarias() con un título vacío debería lanzar un Error.',
    ).rejects.toThrow();

    expect(
      (await enBaseDeDatos()).map((t) => t.titulo),
      'Tras el error no debería haberse guardado "Tercera": usa this.em.transactional().',
    ).toEqual(['Buena', 'Otra']);
  });
});
