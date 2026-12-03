import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
class CatalogoService {
  listar(): string[] {
    return ['Cuaderno', 'Lápiz'];
  }
}

@Controller('catalogo')
class CatalogoController {
  constructor(private readonly catalogo: CatalogoService) {}

  @Get()
  listar() {
    return this.catalogo.listar();
  }
}

// Exercise: the catalog pieces are registered straight in AppModule.
// Move them into CatalogoModule and import that module from AppModule.
@Module({
  controllers: [CatalogoController],
  providers: [CatalogoService],
})
export class CatalogoModule {}

@Module({
  imports: [CatalogoModule],
})
export class AppModule {}
