import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Column, DataType, Model, Sequelize, Table } from 'sequelize-typescript';

@Table({ tableName: 'tareas', timestamps: false })
export class Tarea extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  declare titulo: string;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare hecha: boolean;
}

@Injectable()
export class TareasService {
  constructor(
    @InjectModel(Tarea) private readonly tareas: typeof Tarea,
    @InjectConnection() private readonly sequelize: Sequelize,
  ) {}

  // Exercise: save a new task and return it.
  async crear(titulo: string): Promise<Tarea> {
    return this.tareas.create({ titulo });
  }

  // Exercise: the tasks that are not done, ordered by id.
  async pendientes(): Promise<Tarea[]> {
    return this.tareas.findAll({ where: { hecha: false }, order: [['id', 'ASC']] });
  }

  // Exercise: mark the task as done and return it.
  // If it does not exist, throw NotFoundException.
  async completar(id: number): Promise<Tarea> {
    const tarea = await this.tareas.findByPk(id);
    if (!tarea) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    return tarea.update({ hecha: true });
  }

  // Exercise: create one task per title, all or none: if any title is
  // empty, throw an Error and save none.
  async crearVarias(titulos: string[]): Promise<number> {
    return this.sequelize.transaction(async (transaction) => {
      for (const titulo of titulos) {
        if (titulo.trim() === '') {
          throw new Error('Una tarea no puede tener el título vacío');
        }
        await this.tareas.create({ titulo }, { transaction });
      }
      return titulos.length;
    });
  }
}
