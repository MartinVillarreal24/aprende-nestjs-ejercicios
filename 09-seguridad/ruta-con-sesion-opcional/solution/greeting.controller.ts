import { Controller, Get } from '@nestjs/common';
import { Authenticate, CurrentUser } from '@nestjs/authentication';

export interface User {
  id: string;
  email: string;
}

@Controller()
export class GreetingController {
  @Authenticate({ optional: true })
  @Get('saludo')
  greeting(@CurrentUser() user: User | null) {
    return { message: user ? `Hola, ${user.email}` : 'Hola, invitado' };
  }
}
