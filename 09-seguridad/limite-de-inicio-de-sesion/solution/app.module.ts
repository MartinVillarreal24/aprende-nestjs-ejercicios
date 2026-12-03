import { Controller, Get, HttpCode, Module, Post } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { seconds, Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Controller()
class DemoController {
  @Throttle({ default: { limit: 3, ttl: seconds(60) } })
  @HttpCode(200)
  @Post('login')
  login() {
    return { ok: true };
  }

  @Get('productos')
  productos() {
    return ['café', 'té'];
  }
}

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: seconds(60), limit: 5 }])],
  controllers: [DemoController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
