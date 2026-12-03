import { Controller, Get, HttpCode, Module, Post } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Controller()
class DemoController {
  // TODO: only 3 attempts per minute on this route.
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
  imports: [
    // TODO: by default every route accepts 5 requests per minute (the ttl is in milliseconds).
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1000 }]),
  ],
  controllers: [DemoController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
