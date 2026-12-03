import { Field, InputType, IntersectionType, OmitType, PickType } from '@nestjs/graphql';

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

@InputType()
export class CambiarCorreoInput extends PickType(RegistroInput, ['correo'] as const) {}

@InputType()
export class RegistroPublicoInput extends OmitType(RegistroInput, ['rol'] as const) {}

@InputType()
export class RegistroConOrigenInput extends IntersectionType(RegistroInput, OrigenInput) {}
