import { Controller, Get, Module, ParseEnumPipe, Query } from '@nestjs/common';

enum Estado {
  Pendiente = 'pendiente',
  Hecha = 'hecha',
}

@Controller('tareas')
class TareasController {
  // Exercise: answer an invalid state with the message "Estado inválido: usa pendiente o hecha"
  @Get()
  filtrar(@Query('estado', new ParseEnumPipe(Estado)) estado: Estado) {
    return { estado };
  }
}

@Module({ controllers: [TareasController] })
export class AppModule {}
