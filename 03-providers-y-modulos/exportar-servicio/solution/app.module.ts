import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
class UsuariosService {
  nombreDe(id: number): string {
    return id === 1 ? 'Ana' : 'Desconocido';
  }
}

// Exercise: the application does not start. PerfilesModule needs
// UsuariosService, which lives in UsuariosModule.
@Module({
  providers: [UsuariosService],
  exports: [UsuariosService],
})
class UsuariosModule {}

@Injectable()
class PerfilesService {
  constructor(private readonly usuarios: UsuariosService) {}

  saludo(id: number): string {
    return `Perfil de ${this.usuarios.nombreDe(id)}`;
  }
}

@Controller('perfiles')
class PerfilesController {
  constructor(private readonly perfiles: PerfilesService) {}

  @Get('1')
  uno() {
    return this.perfiles.saludo(1);
  }
}

@Module({
  imports: [UsuariosModule],
  controllers: [PerfilesController],
  providers: [PerfilesService],
})
class PerfilesModule {}

@Module({
  imports: [PerfilesModule],
})
export class AppModule {}
