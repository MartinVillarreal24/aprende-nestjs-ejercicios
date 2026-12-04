import { Injectable, Module, type INestApplication, type OnApplicationShutdown } from '@nestjs/common';

@Injectable()
export class Conexion implements OnApplicationShutdown {
  cerrada = false;

  onApplicationShutdown() {
    this.cerrada = true;
  }
}

@Module({ providers: [Conexion] })
export class AppModule {}

export function configurarApp(app: INestApplication) {
  app.enableShutdownHooks();
}
