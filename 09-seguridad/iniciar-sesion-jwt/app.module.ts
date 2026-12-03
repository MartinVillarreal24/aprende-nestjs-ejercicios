import { Body, Controller, HttpCode, Module, Post } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.js';

@Controller('auth')
class AuthController {
  constructor(private readonly auth: AuthService) {}

  @HttpCode(200)
  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.auth.signIn(body.email, body.password);
  }
}

@Module({
  imports: [JwtModule.register({ secret: 'secreto-de-prueba', signOptions: { expiresIn: '60s' } })],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AppModule {}
