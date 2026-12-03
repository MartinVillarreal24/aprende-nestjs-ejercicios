import { BadRequestException, Controller, Get, Module, ParseEnumPipe, Query } from '@nestjs/common';

enum Estado {
  Pendiente = 'pendiente',
  Hecha = 'hecha',
}

@Controller('tareas')
class TareasController {
  @Get()
  filtrar(
    @Query(
      'estado',
      new ParseEnumPipe(Estado, {
        exceptionFactory: () => new BadRequestException('Estado inválido: usa pendiente o hecha'),
      }),
    )
    estado: Estado,
  ) {
    return { estado };
  }
}

@Module({ controllers: [TareasController] })
export class AppModule {}
