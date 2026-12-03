import { type ArgumentMetadata, Body, Controller, Injectable, Module, type PipeTransform, Post } from '@nestjs/common';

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

// Exercise: register RecortarPipe for the whole application
@Module({ controllers: [MensajesController] })
export class AppModule {}
