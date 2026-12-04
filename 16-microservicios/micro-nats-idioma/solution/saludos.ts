import { Controller } from '@nestjs/common';
import { Ctx, MessagePattern, NatsContext, Payload } from '@nestjs/microservices';

@Controller()
export class SaludosController {
  /**
   * Greets in the language of the message headers: header 'x-idioma' = 'en' -> `hello ${nombre}`,
   * any other value, or no header at all -> `hola ${nombre}`.
   * The headers can be undefined, and get(name) returns '' when missing.
   */
  @MessagePattern('saludar')
  saludar(@Payload() nombre: string, @Ctx() ctx: NatsContext): string {
    const idioma = ctx.getHeaders()?.get('x-idioma');
    return idioma === 'en' ? `hello ${nombre}` : `hola ${nombre}`;
  }
}
