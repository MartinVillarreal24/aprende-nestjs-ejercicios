import {
  Controller,
  Get,
  Injectable,
  Module,
  type OnModuleInit,
} from '@nestjs/common';
import { LazyModuleLoader } from '@nestjs/core';

@Injectable()
export class AyudaService implements OnModuleInit {
  private listo = false;

  // Nest calls this in a normal module, but never in a lazy one.
  onModuleInit(): void {
    this.listo = true;
  }

  responder(): string {
    return this.listo ? 'listo' : 'sin iniciar';
  }
}

@Module({
  providers: [AyudaService],
  exports: [AyudaService],
})
export class AyudaModule {}

// Exercise: AyudaService prepares itself in onModuleInit, but Nest does not
// call lifecycle hooks in lazy modules.
@Controller('ayuda')
export class AyudaController {
  constructor(private readonly lazyModuleLoader: LazyModuleLoader) {}

  @Get()
  async ver(): Promise<string> {
    const moduleRef = await this.lazyModuleLoader.load(() => AyudaModule);
    return moduleRef.get(AyudaService).responder();
  }
}

@Module({
  controllers: [AyudaController],
})
export class AppModule {}
