import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RedisContext } from '@nestjs/microservices';

@Controller()
export class AvisosController {
  readonly recibidos: string[] = [];

  /**
   * With Redis wildcards, one handler listens to every channel that starts with 'avisos.'.
   * Stores `<channel>: <text>` (for example 'avisos.correo: hola') in this.recibidos,
   * but ignores the channels that end in '.debug'. The channel comes from the context: ctx.getChannel().
   */
  @EventPattern<string>('avisos.*')
  recibir(@Payload() texto: string, @Ctx() ctx: RedisContext): void {
    const canal = ctx.getChannel();
    if (canal.endsWith('.debug')) {
      return;
    }
    this.recibidos.push(`${canal}: ${texto}`);
  }
}
