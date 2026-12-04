import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// Exercise: complete the schema:
//   titulo     required text; Mongoose must trim the spaces at both ends
//   hecha      boolean, false by default
//   etiquetas  list of strings, empty by default
// and ask Mongoose to add the dates createdAt and updatedAt (timestamps).
@Schema({ timestamps: true })
export class Tarea {
  @Prop({ required: true, trim: true })
  titulo: string;

  @Prop({ default: false })
  hecha: boolean;

  @Prop({ type: [String], default: [] })
  etiquetas: string[];
}

export const TareaSchema = SchemaFactory.createForClass(Tarea);
