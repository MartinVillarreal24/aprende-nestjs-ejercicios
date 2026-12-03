import { Extensions, Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Cuenta {
  @Field()
  titular: string;

  @Field({ nullable: true })
  @Extensions({ rol: 'admin' })
  saldo?: string;

  @Field({ nullable: true })
  @Extensions({ rol: 'auditor' })
  movimientos?: string;
}
