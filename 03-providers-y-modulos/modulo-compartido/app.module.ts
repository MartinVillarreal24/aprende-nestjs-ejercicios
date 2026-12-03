import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
class VisitasService {
  private total = 0;

  registrar(): number {
    this.total += 1;
    return this.total;
  }
}

@Controller('blog')
class BlogController {
  constructor(private readonly visitas: VisitasService) {}

  @Get()
  ver() {
    return { visitas: this.visitas.registrar() };
  }
}

@Controller('tienda')
class TiendaController {
  constructor(private readonly visitas: VisitasService) {}

  @Get()
  ver() {
    return { visitas: this.visitas.registrar() };
  }
}

// Exercise: each module registers its own VisitasService, so there are two
// separate counters. Create a VisitasModule that owns the service, exports it,
// and make both modules import it.
@Module({
  controllers: [BlogController],
  providers: [VisitasService],
})
class BlogModule {}

@Module({
  controllers: [TiendaController],
  providers: [VisitasService],
})
class TiendaModule {}

@Module({
  imports: [BlogModule, TiendaModule],
})
export class AppModule {}
