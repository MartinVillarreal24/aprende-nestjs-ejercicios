import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  crear(id: number, total: number): { id: number; total: number } {
    this.logger.log('Pedido creado', { id, total });
    if (total > 1000) {
      this.logger.warn('Pedido grande', { id, total });
    }
    return { id, total };
  }
}
