import { type ArgumentMetadata, Body, Controller, Injectable, Module, type PipeTransform, Post } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';

@Injectable()
export class RecortarPipe implements PipeTransform {
  transform(valor: unknown, metadata: ArgumentMetadata) {
    if (metadata.type === 'body' && typeof valor === 'object' && valor !== null) {
      return Object.fromEntries(
        Object.entries(valor).map(([clave, v]) => [clave, typeof v === 'string' ? v.trim() : v]),
      );
    }
    return valor;
  }
}

@Controller('mensajes')
class MensajesController {
  @Post()
  enviar(@Body() mensaje: { texto: string }) {
    return { recibido: `[${mensaje.texto}]` };
  }
}

@Module({
  controllers: [MensajesController],
  providers: [{ provide: APP_PIPE, useClass: RecortarPipe }],
})
export class AppModule {}
