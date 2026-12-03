import { Injectable } from '@nestjs/common';

@Injectable()
export class OrdersService {
  // Exercise: log with a Logger whose context is the class name.
  // - for every order: level "log", message "Pedido creado", and the object
  //   { id, total } as structured data after the message
  // - when total is greater than 1000, also level "warn", message "Pedido grande"
  crear(id: number, total: number): { id: number; total: number } {
    return { id, total };
  }
}
