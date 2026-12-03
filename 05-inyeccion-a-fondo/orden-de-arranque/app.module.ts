import {
  Injectable,
  Module,
  type OnApplicationBootstrap,
  type OnModuleInit,
} from '@nestjs/common';

@Injectable()
export class ConexionService implements OnApplicationBootstrap {
  abierta = false;

  // Exercise: RepositorioService reads `abierta` in its own onModuleInit, which
  // runs before any onApplicationBootstrap. Open the connection earlier.
  onApplicationBootstrap(): void {
    this.abierta = true;
  }
}

@Injectable()
export class RepositorioService implements OnModuleInit {
  conexionAlIniciar: boolean | undefined;

  constructor(private readonly conexion: ConexionService) {}

  onModuleInit(): void {
    this.conexionAlIniciar = this.conexion.abierta;
  }
}

@Module({
  providers: [RepositorioService, ConexionService],
})
export class AppModule {}
