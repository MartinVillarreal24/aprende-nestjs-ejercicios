import { Controller, Get, Module } from '@nestjs/common';
import { ConditionalModule, ConfigModule } from '@nestjs/config';

@Controller('extras')
export class ExtrasController {
  @Get()
  listar(): string[] {
    return ['modo oscuro', 'exportar a CSV'];
  }
}

@Module({ controllers: [ExtrasController] })
export class ExtrasModule {}

@Module({
  imports: [
    ConfigModule.forRoot({ ignoreEnvFile: true }),
    ConditionalModule.registerWhen(ExtrasModule, 'ENABLE_EXTRAS'),
  ],
})
export class AppModule {}
