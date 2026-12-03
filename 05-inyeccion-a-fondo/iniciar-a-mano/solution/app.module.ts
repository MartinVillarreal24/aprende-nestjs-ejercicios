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

// Nest does not call lifecycle hooks in lazy modules: we call onModuleInit.
@Controller('ayuda')
export class AyudaController {
  constructor(private readonly lazyModuleLoader: LazyModuleLoader) {}

  @Get()
  async ver(): Promise<string> {
    const moduleRef = await this.lazyModuleLoader.load(() => AyudaModule);
    const ayuda = moduleRef.get(AyudaService);
    ayuda.onModuleInit();
    return ayuda.responder();
  }
}

@Module({
  controllers: [AyudaController],
})
export class AppModule {}
