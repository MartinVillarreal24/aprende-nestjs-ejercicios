import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// Exercise: complete the schema:
//   titulo     required text; Mongoose must trim the spaces at both ends
//   hecha      boolean, false by default
//   etiquetas  list of strings, empty by default
// and ask Mongoose to add the dates createdAt and updatedAt (timestamps).
@Schema()
export class Tarea {
  @Prop()
  titulo: string;

  hecha: boolean;

  etiquetas: string[];
}

export const TareaSchema = SchemaFactory.createForClass(Tarea);
