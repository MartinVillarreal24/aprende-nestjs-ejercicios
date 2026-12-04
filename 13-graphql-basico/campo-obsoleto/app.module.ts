import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, GraphQLModule, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Contacto {
  @Field()
  nombre: string;

  // Exercise: `telefonoViejo` is replaced by `telefono`; mark it as deprecated with the reason 'Usa telefono'
  @Field()
  telefonoViejo: string;

  @Field()
  telefono: string;
}

@Resolver(() => Contacto)
export class ContactosResolver {
  @Query(() => Contacto)
  contacto(): Contacto {
    return { nombre: 'Diego', telefonoViejo: '555-0100', telefono: '+34 555 0100' };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [ContactosResolver],
})
export class AppModule {}
