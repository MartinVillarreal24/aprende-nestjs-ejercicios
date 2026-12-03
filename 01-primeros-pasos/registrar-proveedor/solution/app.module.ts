import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
class RelojService {
  horaActual(): string {
    return '12:00';
  }
}

@Controller()
class AppController {
  constructor(private readonly relojService: RelojService) {}

  @Get('hora')
  hora(): string {
    return this.relojService.horaActual();
  }
}

// Exercise: the app does not start. Nest needs to know where RelojService lives.
@Module({
  controllers: [AppController],
  providers: [RelojService],
})
export class AppModule {}
