import { type ArgumentsHost, Catch, Controller, type ExceptionFilter, Get, HttpException, Module, NotFoundException } from '@nestjs/common';
import type { Response } from 'express';

@Catch(HttpException)
class EnEspanolFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    res.status(exception.getStatus()).json({ error: 'Recurso no disponible' });
  }
}

// Exercise: use EnEspanolFilter only in this controller
@Controller('tienda')
class TiendaController {
  @Get()
  ver() {
    throw new NotFoundException();
  }
}

@Controller('blog')
class BlogController {
  @Get()
  ver() {
    throw new NotFoundException();
  }
}

@Module({ controllers: [TiendaController, BlogController] })
export class AppModule {}
