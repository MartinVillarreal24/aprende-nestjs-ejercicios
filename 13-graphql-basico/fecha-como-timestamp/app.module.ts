import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, GraphQLModule, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Suscripcion {
  @Field()
  creada: Date;

  // Exercise: this field must reach clients as a timestamp (milliseconds, a number), while `creada` stays an ISO text
  @Field()
  vence: Date;
}

@Resolver(() => Suscripcion)
export class SuscripcionResolver {
  @Query(() => Suscripcion)
  suscripcion(): Suscripcion {
    return { creada: new Date('2026-01-01T00:00:00Z'), vence: new Date('2027-01-01T00:00:00Z') };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [SuscripcionResolver],
})
export class AppModule {}
