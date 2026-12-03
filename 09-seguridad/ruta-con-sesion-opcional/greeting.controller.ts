import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';

export interface User {
  id: string;
  email: string;
}

@Controller()
export class GreetingController {
  // TODO: anonymous visitors must be welcome too. Make the authentication optional on this
  // route so `user` is null for them and the signed-in user otherwise.
  @Get('saludo')
  greeting(user: User | null) {
    return { message: user ? `Hola, ${user.email}` : 'Hola, invitado' };
  }
}
