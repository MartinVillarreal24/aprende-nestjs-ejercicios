import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'node:path';

@Injectable()
export class AjustesService {
  constructor(private readonly config: ConfigService) {}

  saludo(): string {
    return this.config.get<string>('SALUDO', 'sin saludo');
  }

  color(): string {
    return this.config.get<string>('COLOR', 'sin color');
  }
}

@Controller()
export class AjustesController {
  constructor(private readonly ajustes: AjustesService) {}

  @Get()
  saludo(): string {
    return this.ajustes.saludo();
  }

  @Get('color')
  color(): string {
    return this.ajustes.color();
  }
}

@Module({
  controllers: [AjustesController],
  providers: [AjustesService],
})
export class AjustesModule {}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(import.meta.dirname, 'config.env'),
    }),
    AjustesModule,
  ],
})
export class AppModule {}
