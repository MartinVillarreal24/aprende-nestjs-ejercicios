import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { NestFactory, SerializedGraph } from '@nestjs/core';

@Injectable()
export class BaseDeDatos {
  static conexiones = 0;

  constructor() {
    // A real constructor would open a connection here.
    BaseDeDatos.conexiones++;
  }
}

@Controller('tareas')
export class TareasController {
  constructor(private readonly db: BaseDeDatos) {}

  @Get()
  listar(): string[] {
    return [];
  }
}

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly db: BaseDeDatos) {}

  @Get()
  listar(): string[] {
    return [];
  }
}

@Module({
  controllers: [UsuariosController, TareasController],
  providers: [BaseDeDatos],
})
export class AppModule {}

// Exercise: return the names of the controllers of AppModule, sorted, WITHOUT
// running any constructor or lifecycle hook (as a CI job would, with no
// database around). Create the application in preview mode with a snapshot,
// read the serialized graph and close the application.
export async function listarControladores(): Promise<string[]> {
  const app = await NestFactory.create(AppModule, {
    snapshot: true,
    preview: true,
    logger: false,
  });
  try {
    const grafo = app.get(SerializedGraph).toJSON();
    return Object.values(grafo.nodes)
      .filter((nodo) => nodo.metadata.type === 'controller')
      .map((nodo) => nodo.label)
      .sort();
  } finally {
    await app.close();
  }
}
