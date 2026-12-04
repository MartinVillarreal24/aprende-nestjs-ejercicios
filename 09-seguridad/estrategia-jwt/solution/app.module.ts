import { Controller, Get, Module, Req, UseGuards } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthGuard, PassportModule } from '@nestjs/passport';
import type { Request } from 'express';
import { JWT_SECRET, JwtStrategy } from './jwt.strategy.js';

@Controller()
class ProfileController {
  @UseGuards(AuthGuard('jwt'))
  @Get('perfil')
  perfil(@Req() request: Request) {
    return request.user;
  }
}

@Module({
  imports: [PassportModule, JwtModule.register({ secret: JWT_SECRET })],
  controllers: [ProfileController],
  providers: [JwtStrategy],
})
export class AppModule {}
