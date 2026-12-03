import { Controller, Get, Injectable, Module } from '@nestjs/common';

// One instance for the whole application.
@Injectable()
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
