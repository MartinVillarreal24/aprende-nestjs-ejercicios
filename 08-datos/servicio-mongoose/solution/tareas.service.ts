import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

export interface Tarea {
  _id: string;
  titulo: string;
  hecha: boolean;
}

export const TAREA = 'Tarea';

@Injectable()
export class TareasService {
  constructor(@InjectModel(TAREA) private readonly tareas: Model<Tarea>) {}

  // Exercise: save a new task with Model.create() and return it.
  async crear(titulo: string): Promise<Tarea> {
    return this.tareas.create({ titulo });
  }

  // Exercise: the tasks that are not done (hecha: false), with find(), newest first:
  // sort by _id descending with .sort({ _id: -1 }) and finish with .exec().
  async pendientes(): Promise<Tarea[]> {
    return this.tareas.find({ hecha: false }).sort({ _id: -1 }).exec();
  }

  // Exercise: mark the task as done with findByIdAndUpdate(id, { hecha: true },
  // { returnDocument: 'after' }).exec() and return the new document.
  // If it does not exist (it returns null), throw NotFoundException.
  async completar(id: string): Promise<Tarea> {
    const tarea = await this.tareas
      .findByIdAndUpdate(id, { hecha: true }, { returnDocument: 'after' })
      .exec();
    if (!tarea) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    return tarea;
  }
}
