import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class RegistroInput {
  @Field()
  correo: string;

  @Field()
  clave: string;

  @Field()
  rol: string;
}

@InputType()
export class OrigenInput {
  @Field()
  origen: string;
}

// Derive these three inputs instead of writing their fields again.
// Right now they are plain copies of RegistroInput.

// Only `correo`.
@InputType()
export class CambiarCorreoInput extends RegistroInput {}

// Everything except `rol`.
@InputType()
export class RegistroPublicoInput extends RegistroInput {}

// The fields of RegistroInput and of OrigenInput together.
@InputType()
export class RegistroConOrigenInput extends RegistroInput {}
