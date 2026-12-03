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

  // Guarda una tarea nueva con Model.create() y la devuelve.
  async crear(titulo: string): Promise<Tarea> {
    throw new Error('Pendiente: implementa crear()');
  }

  // Las tareas sin hacer (hecha: false), con find(), las más nuevas primero:
  // ordena por _id descendente con .sort({ _id: -1 }) y termina con .exec().
  async pendientes(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa pendientes()');
  }

  // Marca la tarea como hecha con findByIdAndUpdate(id, { hecha: true },
  // { returnDocument: 'after' }).exec() y devuelve el documento nuevo.
  // Si no existe (devuelve null), lanza NotFoundException.
  async completar(id: string): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }
}
