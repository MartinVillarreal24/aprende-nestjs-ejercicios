import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// Completa el esquema:
//   titulo     texto obligatorio; Mongoose debe quitar los espacios de los extremos (trim)
//   hecha      booleano que vale false por defecto
//   etiquetas  lista de textos, vacía por defecto
// y pide a Mongoose que añada las fechas createdAt y updatedAt (timestamps).
@Schema()
export class Tarea {
  @Prop()
  titulo: string;

  hecha: boolean;

  etiquetas: string[];
}

export const TareaSchema = SchemaFactory.createForClass(Tarea);
