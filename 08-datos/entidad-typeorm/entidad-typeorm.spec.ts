import { DataSource } from 'typeorm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Tarea } from './tarea.entity.js';

describe('entidad-typeorm: la entidad Tarea', () => {
  let origen: DataSource;

  beforeEach(async () => {
    origen = new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [Tarea],
      synchronize: true,
    });
    await origen.initialize();
  });

  afterEach(async () => {
    await origen.destroy();
  });

  it('guarda una tarea con hecha en false y fecha de creación', async () => {
    const repositorio = origen.getRepository<any>(Tarea);

    const tarea = await repositorio.save(repositorio.create({ titulo: 'Aprender TypeORM' }));
    const guardada = await repositorio.findOneBy({ id: tarea.id });

    expect(guardada?.titulo, 'La tarea debería guardar su título. ¿Añadiste @Column() a titulo?').toBe('Aprender TypeORM');
    expect(guardada?.hecha, 'hecha debería valer false si no la indicas. Usa @Column({ default: false }).').toBe(false);
    expect(guardada?.creadaEn, 'creadaEn debería ser una fecha rellenada al guardar. Usa @CreateDateColumn().').toBeInstanceOf(Date);
  });

  it('el título es obligatorio', async () => {
    const repositorio = origen.getRepository<any>(Tarea);

    await expect(
      repositorio.save(repositorio.create({})),
      'Guardar una tarea sin título debería fallar: la columna es obligatoria (no pongas nullable).',
    ).rejects.toThrow();
  });

  it('la tabla se llama tareas y tiene las cuatro columnas', () => {
    const metadatos = origen.getMetadata(Tarea);

    expect(metadatos.tableName, 'La tabla debería llamarse "tareas".').toBe('tareas');
    expect(
      metadatos.columns.map((c) => c.propertyName).sort(),
      'La entidad debería tener las columnas creadaEn, hecha, id y titulo.',
    ).toEqual(['creadaEn', 'hecha', 'id', 'titulo']);
  });
});
