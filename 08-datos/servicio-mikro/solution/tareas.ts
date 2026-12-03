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

  // Guarda una tarea nueva (recuerda hacer flush) y la devuelve.
  async crear(titulo: string): Promise<Tarea> {
    const tarea = this.tareas.create({ titulo });
    await this.em.flush();
    return tarea;
  }

  // Las tareas sin hacer, ordenadas por id.
  async pendientes(): Promise<Tarea[]> {
    return this.tareas.find({ hecha: false }, { orderBy: { id: 'asc' } });
  }

  // Marca la tarea como hecha, guarda el cambio y la devuelve.
  // Si no existe, lanza NotFoundException.
  async completar(id: number): Promise<Tarea> {
    const tarea = await this.tareas.findOne({ id });
    if (!tarea) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    tarea.hecha = true;
    await this.em.flush();
    return tarea;
  }

  // Crea una tarea por cada título, todas o ninguna: si algún título está
  // vacío, lanza un Error y no se guarda ninguna.
  async crearVarias(titulos: string[]): Promise<number> {
    await this.em.transactional(async (em) => {
      for (const titulo of titulos) {
        if (titulo.trim() === '') {
          throw new Error('Una tarea no puede tener el título vacío');
        }
        em.create(Tarea, { titulo });
      }
    });
    return titulos.length;
  }
}
