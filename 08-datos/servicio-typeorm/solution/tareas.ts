import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Column, Entity, PrimaryGeneratedColumn, Repository } from 'typeorm';

@Entity('tareas')
export class Tarea {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  titulo: string;

  @Column({ default: false })
  hecha: boolean;
}

@Injectable()
export class TareasService {
  constructor(
    @InjectRepository(Tarea) private readonly repositorio: Repository<Tarea>,
  ) {}

  // Exercise: save a new task and return it (with its id).
  async crear(titulo: string): Promise<Tarea> {
    return this.repositorio.save(this.repositorio.create({ titulo }));
  }

  // Exercise: the tasks that are not done, ordered by id.
  async pendientes(): Promise<Tarea[]> {
    return this.repositorio.find({ where: { hecha: false }, order: { id: 'ASC' } });
  }

  // Exercise: mark the task as done and return it.
  // If it does not exist, throw NotFoundException.
  async completar(id: number): Promise<Tarea> {
    const tarea = await this.repositorio.findOneBy({ id });
    if (!tarea) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    tarea.hecha = true;
    return this.repositorio.save(tarea);
  }

  // Exercise: how many tasks there are in total.
  async contar(): Promise<number> {
    return this.repositorio.count();
  }
}
