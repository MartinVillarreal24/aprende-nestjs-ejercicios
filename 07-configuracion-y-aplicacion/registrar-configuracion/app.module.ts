import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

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

// Exercise: import ConfigModule here so that AjustesService can inject
// ConfigService. Load the file config.env that sits next to this one, and make
// the module global (AjustesModule does not import ConfigModule itself).
@Module({
  imports: [AjustesModule],
})
export class AppModule {}
