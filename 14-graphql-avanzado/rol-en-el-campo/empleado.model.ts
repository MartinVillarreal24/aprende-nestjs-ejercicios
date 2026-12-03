import { Field, Float, ID, ObjectType } from '@nestjs/graphql';
import { requiereRol } from './requiere-rol.middleware.js';

@ObjectType()
export class Empleado {
  @Field(() => ID)
  id: number;

  @Field()
  nombre: string;

  @Field(() => Float, { nullable: true, middleware: [requiereRol('admin')] })
  salario?: number;

  @Field({ nullable: true, middleware: [requiereRol('editor')] })
  notas?: string;
}
