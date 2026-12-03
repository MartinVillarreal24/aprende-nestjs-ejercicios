import { Injectable, Module, type OnModuleInit } from '@nestjs/common';

@Injectable()
export class ConexionService implements OnModuleInit {
  abierta = false;

  // Nest runs the dependency's onModuleInit before its dependents' ones.
  onModuleInit(): void {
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
