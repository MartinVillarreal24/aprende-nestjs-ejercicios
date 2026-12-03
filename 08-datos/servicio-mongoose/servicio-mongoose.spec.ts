import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TAREA, TareasService, type Tarea } from './tareas.service.js';

// Un modelo falso con las operaciones que usa el servicio.
// Cada consulta devuelve un objeto con sort() y exec(), como las de Mongoose.
class ModeloFalso {
  filas: Tarea[] = [];
  siguiente = 1;

  async create(datos: { titulo: string }): Promise<Tarea> {
    const fila = { _id: String(this.siguiente++), titulo: datos.titulo, hecha: false };
    this.filas.push(fila);
    return fila;
  }

  find(filtro: Partial<Tarea>) {
    let resultado = this.filas.filter((f) => Object.entries(filtro).every(([k, v]) => f[k as keyof Tarea] === v));
    const consulta = {
      sort: (orden: { _id: 1 | -1 }) => {
        resultado = [...resultado].sort((a, b) => (Number(a._id) - Number(b._id)) * orden._id);
        return consulta;
      },
      exec: async () => resultado,
    };
    return consulta;
  }

  findByIdAndUpdate(id: string, cambios: Partial<Tarea>, opciones: { returnDocument: 'before' | 'after' }) {
    return {
      exec: async () => {
        const fila = this.filas.find((f) => f._id === id);
        if (!fila) {
          return null;
        }
        const antes = { ...fila };
        Object.assign(fila, cambios);
        return opciones.returnDocument === 'after' ? fila : antes;
      },
    };
  }
}

describe('servicio-mongoose: TareasService con un modelo falso', () => {
  let modelo: ModeloFalso;
  let servicio: TareasService;

  beforeEach(async () => {
    modelo = new ModeloFalso();
    const moduleRef = await Test.createTestingModule({
      providers: [TareasService, { provide: getModelToken(TAREA), useValue: modelo }],
    }).compile();
    servicio = moduleRef.get(TareasService);
  });

  it('crear() guarda y devuelve la tarea', async () => {
    const tarea = await servicio.crear('Aprender Mongoose');

    expect(tarea.titulo, 'crear() debería devolver la tarea creada con su título.').toBe('Aprender Mongoose');
    expect(modelo.filas, 'La tarea debería haberse guardado con Model.create().').toHaveLength(1);
  });

  it('pendientes() devuelve las sin hacer, las más nuevas primero', async () => {
    modelo.filas = [
      { _id: '1', titulo: 'Vieja', hecha: false },
      { _id: '2', titulo: 'Hecha', hecha: true },
      { _id: '3', titulo: 'Nueva', hecha: false },
    ];

    const lista = await servicio.pendientes();

    expect(
      lista.map((t) => t.titulo),
      'pendientes() debería devolver "Nueva" y "Vieja", en ese orden: find({ hecha: false }).sort({ _id: -1 }).exec().',
    ).toEqual(['Nueva', 'Vieja']);
  });

  it('completar() devuelve el documento actualizado o lanza NotFoundException', async () => {
    modelo.filas = [{ _id: '1', titulo: 'Regar', hecha: false }];

    const tarea = await servicio.completar('1');

    expect(tarea.hecha, 'completar() debería devolver el documento ya actualizado (returnDocument: "after").').toBe(true);
    await expect(servicio.completar('99'), 'completar("99") debería lanzar NotFoundException.').rejects.toBeInstanceOf(NotFoundException);
  });
});
