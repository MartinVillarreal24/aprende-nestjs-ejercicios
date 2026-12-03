import {
  Controller,
  Delete,
  Get,
  Injectable,
  type MiddlewareConsumer,
  Module,
  type NestMiddleware,
  Param,
  Post,
  RequestMethod,
  type NestModule,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
class ClaveMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (req.header('x-clave') !== 'abc123') {
      res.status(401).json({ error: 'Falta la clave' });
      return;
    }
    next();
  }
}

@Controller('notas')
class NotasController {
  @Get()
  listar() {
    return ['Comprar pan'];
  }

  @Post()
  crear() {
    return { creada: true };
  }

  @Delete(':id')
  borrar(@Param('id') id: string) {
    return { borrada: id };
  }
}

@Module({ controllers: [NotasController] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ClaveMiddleware)
      .forRoutes({ path: 'notas', method: RequestMethod.POST }, { path: 'notas/:id', method: RequestMethod.DELETE });
  }
}
