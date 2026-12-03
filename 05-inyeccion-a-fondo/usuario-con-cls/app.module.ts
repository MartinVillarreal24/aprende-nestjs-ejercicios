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
    // Exercise: mount the CLS middleware and store the `x-usuario` header
    // under the key 'usuario' for every request.
    ClsModule.forRoot({ global: true }),
  ],
  controllers: [YoController],
  providers: [QuienSoyService],
})
export class AppModule {}
