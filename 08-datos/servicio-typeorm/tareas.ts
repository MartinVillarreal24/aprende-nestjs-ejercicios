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
    throw new Error('Pendiente: implementa crear()');
  }

  // Las tareas sin hacer, ordenadas por id.
  async pendientes(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa pendientes()');
  }

  // Marca la tarea como hecha y la devuelve.
  // Si no existe, lanza NotFoundException.
  async completar(id: number): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }

  // Cuántas tareas hay en total.
  async contar(): Promise<number> {
    throw new Error('Pendiente: implementa contar()');
  }
}
