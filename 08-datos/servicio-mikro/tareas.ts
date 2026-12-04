import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';
import { Injectable, NotFoundException } from '@nestjs/common';

@Entity()
export class Tarea {
  @PrimaryKey()
  id: number;

  @Property()
  titulo: string;

  @Property()
  hecha?: boolean = false;
}

@Injectable()
export class TareasService {
  constructor(
    @InjectRepository(Tarea) private readonly tareas: EntityRepository<Tarea>,
    private readonly em: EntityManager,
  ) {}

  // Exercise: save a new task (remember to flush) and return it.
  async crear(titulo: string): Promise<Tarea> {
    throw new Error('Pendiente: implementa crear()');
  }

  // Exercise: the tasks that are not done, ordered by id.
  async pendientes(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa pendientes()');
  }

  // Exercise: mark the task as done, save the change and return it.
  // If it does not exist, throw NotFoundException.
  async completar(id: number): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }

  // Exercise: create one task per title, all or none: if any title is
  // empty, throw an Error and save none.
  async crearVarias(titulos: string[]): Promise<number> {
    throw new Error('Pendiente: implementa crearVarias()');
  }
}
