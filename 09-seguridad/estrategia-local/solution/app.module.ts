import { Controller, HttpCode, Module, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, PassportModule } from '@nestjs/passport';
import type { Request } from 'express';
import { LocalStrategy } from './local.strategy.js';

@Controller()
class AuthController {
  @UseGuards(AuthGuard('local'))
  @HttpCode(200)
  @Post('login')
  login(@Req() request: Request) {
    return request.user;
  }
}

@Module({
  imports: [PassportModule],
  controllers: [AuthController],
  providers: [LocalStrategy],
})
export class AppModule {}
