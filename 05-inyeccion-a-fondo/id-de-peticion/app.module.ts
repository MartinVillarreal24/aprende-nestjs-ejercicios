import { AsyncLocalStorage } from 'node:async_hooks';
import { setTimeout as esperar } from 'node:timers/promises';
import {
  Controller,
  Get,
  Injectable,
  type MiddlewareConsumer,
  Module,
  type NestMiddleware,
  type NestModule,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

export const almacen = new AsyncLocalStorage<{ id: string }>();

@Injectable()
export class ContextoMiddleware implements NestMiddleware {
  // Exercise: everything that runs after this middleware must see the request
  // id (the `x-id` header) through `almacen.getStore()`.
  use(req: Request, _res: Response, next: NextFunction) {
    next();
  }
}

@Injectable()
export class IdService {
  async actual(): Promise<string> {
    await esperar(10);
    return almacen.getStore()?.id ?? 'sin-contexto';
  }
}

@Controller('id')
export class IdController {
  constructor(private readonly ids: IdService) {}

  @Get()
  ver(): Promise<string> {
    return this.ids.actual();
  }
}

@Module({
  controllers: [IdController],
  providers: [IdService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ContextoMiddleware).forRoutes('{*path}');
  }
}
