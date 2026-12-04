import { Mongoose } from 'mongoose';
import { describe, expect, it } from 'vitest';
import { TareaSchema } from './tarea.schema.js';

// A standalone Mongoose, with no connection: validating and filling in values needs no server.
function modelo() {
  return new Mongoose().model('Tarea', TareaSchema);
}

describe('esquema-mongoose: el esquema de Tarea', () => {
  it('el título es obligatorio', () => {
    const Tarea = modelo();

    const error = new Tarea({}).validateSync();

    expect(
      error?.errors.titulo?.kind,
      'Una tarea sin título debería ser inválida. Usa @Prop({ required: true }).',
    ).toBe('required');
  });

  it('quita los espacios sobrantes del título', () => {
    const Tarea = modelo();

    const tarea = new Tarea({ titulo: '  Pintar la puerta  ' });

    expect(tarea.titulo, 'El título debería guardarse sin espacios en los extremos. Usa trim: true.').toBe('Pintar la puerta');
  });

  it('hecha vale false y etiquetas es una lista vacía por defecto', () => {
    const Tarea = modelo();

    const tarea = new Tarea({ titulo: 'Regar' });

    expect(tarea.get('hecha'), 'hecha debería valer false por defecto. Usa @Prop({ default: false }).').toBe(false);
    expect(
      Array.from(tarea.get('etiquetas') ?? []),
      'etiquetas debería ser una lista vacía por defecto. Usa @Prop({ type: [String], default: [] }).',
    ).toEqual([]);
  });

  it('el esquema tiene timestamps', () => {
    const rutas = Object.keys(TareaSchema.paths);

    expect(rutas, 'El esquema debería tener createdAt y updatedAt. Pasa { timestamps: true } a @Schema().').toEqual(
      expect.arrayContaining(['createdAt', 'updatedAt']),
    );
  });
});
