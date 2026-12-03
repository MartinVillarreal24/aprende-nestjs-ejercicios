import { IoAdapter } from '@nestjs/platform-socket.io';
import type { Server, ServerOptions } from 'socket.io';

// TODO: socket.io listens on the path /socket.io by default. Make this adapter create
// the server on the path /tiempo-real instead: override createIOServer, add the
// `path` option and call super.createIOServer with it.
export class AdaptadorConRuta extends IoAdapter {
  createIOServer(port: number | undefined, options?: ServerOptions): Server {
    return super.createIOServer(port, options);
  }
}
