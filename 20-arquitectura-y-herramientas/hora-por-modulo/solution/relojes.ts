import { Injectable, Module, type Type } from '@nestjs/common';
import type { INestApplicationContext } from '@nestjs/common';

@Injectable()
export class RelojService {
  constructor(readonly ciudad: string) {}
}

@Module({
  providers: [{ provide: RelojService, useValue: new RelojService('Madrid') }],
})
export class MadridModule {}

@Module({
  providers: [{ provide: RelojService, useValue: new RelojService('Bogotá') }],
})
export class BogotaModule {}

@Module({ imports: [MadridModule, BogotaModule] })
export class AppModule {}

// Exercise: both modules provide a RelojService. Return the city of the one
// that lives in `modulo`, not the first one Nest happens to find.
export function ciudadDe(
  app: INestApplicationContext,
  modulo: Type<unknown>,
): string {
  return app.select(modulo).get(RelojService, { strict: true }).ciudad;
}
