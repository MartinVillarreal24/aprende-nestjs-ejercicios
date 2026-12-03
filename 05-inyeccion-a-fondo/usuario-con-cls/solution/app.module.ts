import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ClsModule, ClsService } from 'nestjs-cls';

@Injectable()
export class QuienSoyService {
  constructor(private readonly cls: ClsService) {}

  quien(): string {
    return this.cls.get('usuario') ?? 'anónimo';
  }
}

@Controller('yo')
export class YoController {
  constructor(private readonly quien: QuienSoyService) {}

  @Get()
  ver(): string {
    return this.quien.quien();
  }
}

@Module({
  imports: [
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        setup: (cls, req) => {
          cls.set('usuario', req.headers['x-usuario']);
        },
      },
    }),
  ],
  controllers: [YoController],
  providers: [QuienSoyService],
})
export class AppModule {}
