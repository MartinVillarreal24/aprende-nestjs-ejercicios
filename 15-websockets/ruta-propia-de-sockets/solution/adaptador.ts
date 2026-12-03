import { IoAdapter } from '@nestjs/platform-socket.io';
import type { Server, ServerOptions } from 'socket.io';

export class AdaptadorConRuta extends IoAdapter {
  createIOServer(port: number | undefined, options?: ServerOptions): Server {
    return super.createIOServer(port, { ...options, path: '/tiempo-real' } as ServerOptions);
  }
}
