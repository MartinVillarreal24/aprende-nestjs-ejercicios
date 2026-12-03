import { Controller, Get, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { seconds, SkipThrottle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Controller()
class DemoController {
  // TODO: the load balancer calls this route all the time: it must never be limited.
  @SkipThrottle()
  @Get('salud')
  salud() {
    return { ok: true };
  }

  @Get('datos')
  datos() {
    return ['a', 'b'];
  }
}

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { name: 'corto', ttl: seconds(2), limit: 3 },
      { name: 'largo', ttl: seconds(60), limit: 10 },
    ]),
  ],
  controllers: [DemoController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
