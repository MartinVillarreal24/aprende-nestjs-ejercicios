import { Field, ID, ObjectType } from '@nestjs/graphql';
import { enmascararCorreo } from './enmascarar-correo.middleware.js';

@ObjectType()
export class Usuario {
  @Field(() => ID)
  id: number;

  @Field()
  nombre: string;

  @Field({ middleware: [enmascararCorreo] })
  correo: string;
}
