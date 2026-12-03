import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Controller('extras')
export class ExtrasController {
  @Get()
  listar(): string[] {
    return ['modo oscuro', 'exportar a CSV'];
  }
}

@Module({ controllers: [ExtrasController] })
export class ExtrasModule {}

// Exercise: load ExtrasModule only when the environment variable
// ENABLE_EXTRAS is not "false". If the variable does not exist, load it.
@Module({
  imports: [ConfigModule.forRoot({ ignoreEnvFile: true }), ExtrasModule],
})
export class AppModule {}
