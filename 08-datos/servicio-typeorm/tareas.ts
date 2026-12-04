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
    throw new Error('Pendiente: implementa crear()');
  }

  // Exercise: the tasks that are not done, ordered by id.
  async pendientes(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa pendientes()');
  }

  // Exercise: mark the task as done and return it.
  // If it does not exist, throw NotFoundException.
  async completar(id: number): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }

  // Exercise: how many tasks there are in total.
  async contar(): Promise<number> {
    throw new Error('Pendiente: implementa contar()');
  }
}
