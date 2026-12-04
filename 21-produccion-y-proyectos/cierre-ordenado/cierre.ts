import { Injectable, Module, type INestApplication } from '@nestjs/common';

@Injectable()
export class Conexion {
  cerrada = false;

  // Exercise: when the application shuts down, mark the connection as closed.
  // Nest calls a provider's onApplicationShutdown() when the app closes.
}

@Module({ providers: [Conexion] })
export class AppModule {}

// Exercise: this runs before app.listen() in main.ts. Make the app react to the
// termination signals of the platform (SIGTERM from Docker or Kubernetes, SIGINT from Ctrl+C).
export function configurarApp(app: INestApplication) {}
