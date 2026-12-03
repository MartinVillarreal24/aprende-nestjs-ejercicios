import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
class ContadorService {
  private cuenta = 0;

  sumar(): number {
    this.cuenta += 1;
    return this.cuenta;
  }
}

@Controller('a')
class ControladorA {
  constructor(private readonly contador: ContadorService) {}

  @Get()
  sumar() {
    return { cuenta: this.contador.sumar() };
  }
}

// Exercise: this controller builds its own counter, so it does not share the
// one Nest manages. Ask Nest for it instead.
@Controller('b')
class ControladorB {
  constructor(private readonly contador: ContadorService) {}

  @Get()
  sumar() {
    return { cuenta: this.contador.sumar() };
  }
}

@Module({
  controllers: [ControladorA, ControladorB],
  providers: [ContadorService],
})
export class AppModule {}
