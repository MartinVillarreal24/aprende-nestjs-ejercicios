import {
  Controller,
  Get,
  Injectable,
  Module,
  Scope,
} from '@nestjs/common';
import {
  ContextIdFactory,
  type ContextId,
  type ContextIdResolver,
  type ContextIdStrategy,
  type HostComponentInfo,
} from '@nestjs/core';
import type { Request } from 'express';

let creadas = 0;

// Created once per DI sub-tree, not once per request.
@Injectable({ scope: Scope.REQUEST, durable: true })
export class InquilinoService {
  readonly numero = ++creadas;
}

// Requests with the same `x-inquilino` header share one sub-tree (so one
// InquilinoService); different headers get different ones.
export class InquilinoStrategy implements ContextIdStrategy {
  private readonly subArboles = new Map<string, ContextId>();

  attach(contextId: ContextId, request: Request): ContextIdResolver {
    const inquilino = request.header('x-inquilino') ?? 'publico';
    let subArbol = this.subArboles.get(inquilino);
    if (subArbol === undefined) {
      subArbol = ContextIdFactory.create();
      this.subArboles.set(inquilino, subArbol);
    }

    return {
      resolve: (info: HostComponentInfo) =>
        info.isTreeDurable ? subArbol : contextId,
      payload: { inquilino },
    };
  }
}

@Controller('inquilino')
export class InquilinoController {
  constructor(private readonly inquilino: InquilinoService) {}

  @Get()
  ver() {
    return { instancia: this.inquilino.numero };
  }
}

@Module({
  controllers: [InquilinoController],
  providers: [InquilinoService],
})
export class AppModule {}

// The test applies the strategy before building the application.
export function registrarEstrategia(): void {
  ContextIdFactory.apply(new InquilinoStrategy());
}
