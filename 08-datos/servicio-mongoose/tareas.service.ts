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
    throw new Error('Pendiente: implementa crear()');
  }

  // Exercise: the tasks that are not done (hecha: false), with find(), newest first:
  // sort by _id descending with .sort({ _id: -1 }) and finish with .exec().
  async pendientes(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa pendientes()');
  }

  // Exercise: mark the task as done with findByIdAndUpdate(id, { hecha: true },
  // { returnDocument: 'after' }).exec() and return the new document.
  // If it does not exist (it returns null), throw NotFoundException.
  async completar(id: string): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }
}
