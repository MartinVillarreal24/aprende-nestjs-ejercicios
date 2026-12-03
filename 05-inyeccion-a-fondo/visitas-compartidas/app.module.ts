import { Controller, Get, Injectable, Module, Scope } from '@nestjs/common';

// Exercise: the visit counter must be shared by every request.
@Injectable({ scope: Scope.REQUEST })
export class VisitasService {
  private total = 0;

  registrar(): number {
    this.total += 1;
    return this.total;
  }
}

@Controller('visitas')
export class VisitasController {
  constructor(private readonly visitas: VisitasService) {}

  @Get()
  contar() {
    return { visitas: this.visitas.registrar() };
  }
}

@Module({
  controllers: [VisitasController],
  providers: [VisitasService],
})
export class AppModule {}
