import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
class RelojService {
  hora(): string {
    return '12:00';
  }
}

@Module({
  providers: [RelojService],
  exports: [RelojService],
})
class RelojModule {}

// Exercise: FuncionesComunesModule gathers shared modules. Modules that import it
// should receive RelojService without importing RelojModule themselves.
@Module({
  imports: [RelojModule],
  exports: [RelojModule],
})
class FuncionesComunesModule {}

@Controller('agenda')
class AgendaController {
  constructor(private readonly reloj: RelojService) {}

  @Get()
  hora() {
    return `Son las ${this.reloj.hora()}`;
  }
}

@Module({
  imports: [FuncionesComunesModule],
  controllers: [AgendaController],
})
export class AppModule {}
