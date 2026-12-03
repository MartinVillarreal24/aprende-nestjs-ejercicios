import { Body, Controller, Post } from '@nestjs/common';
import { RegisterDto } from './register.dto.js';

@Controller('register')
export class RegisterController {
  @Post()
  registrar(@Body() dto: RegisterDto) {
    return { ok: true, email: dto.email };
  }
}
