import { Controller, Get, Module, Post } from '@nestjs/common';

@Controller()
class BankController {
  @Post('transferencias')
  transferir() {
    return { hecho: true };
  }

  @Get('saldo')
  saldo() {
    return { saldo: 100 };
  }

  @Post('webhooks/pagos')
  webhook() {
    return { recibido: true };
  }
}

@Module({ controllers: [BankController] })
export class AppModule {}
