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

  // Guarda una tarea nueva y la devuelve (con su id).
  async crear(titulo: string): Promise<Tarea> {
    return this.repositorio.save(this.repositorio.create({ titulo }));
  }

  // Las tareas sin hacer, ordenadas por id.
  async pendientes(): Promise<Tarea[]> {
    return this.repositorio.find({ where: { hecha: false }, order: { id: 'ASC' } });
  }

  // Marca la tarea como hecha y la devuelve.
  // Si no existe, lanza NotFoundException.
  async completar(id: number): Promise<Tarea> {
    const tarea = await this.repositorio.findOneBy({ id });
    if (!tarea) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    tarea.hecha = true;
    return this.repositorio.save(tarea);
  }

  // Cuántas tareas hay en total.
  async contar(): Promise<number> {
    return this.repositorio.count();
  }
}
