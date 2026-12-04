import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Injectable, Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, ID, ObjectType, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Jugador {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;

  equipoId: string;
}

@ObjectType()
export class Equipo {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;

}

@Injectable()
export class LigaService {
  private readonly equipos: Equipo[] = [
    { id: 'e1', nombre: 'Halcones' },
    { id: 'e2', nombre: 'Linces' },
  ];

  private readonly jugadores: Jugador[] = [
    { id: 'j1', nombre: 'Marta', equipoId: 'e1' },
    { id: 'j2', nombre: 'Pablo', equipoId: 'e2' },
    { id: 'j3', nombre: 'Sara', equipoId: 'e1' },
  ];

  buscarEquipo(id: string): Equipo | undefined {
    return this.equipos.find((equipo) => equipo.id === id);
  }

  jugadoresDe(equipoId: string): Jugador[] {
    return this.jugadores.filter((jugador) => jugador.equipoId === equipoId);
  }
}

@Resolver(() => Equipo)
export class EquiposResolver {
  constructor(private readonly liga: LigaService) {}

  @Query(() => Equipo, { nullable: true })
  equipo(@Args('id', { type: () => ID }) id: string): Equipo | undefined {
    return this.liga.buscarEquipo(id);
  }

  @ResolveField(() => [Jugador])
  jugadores(@Parent() equipo: Equipo): Jugador[] {
    return this.liga.jugadoresDe(equipo.id);
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [LigaService, EquiposResolver],
})
export class AppModule {}
