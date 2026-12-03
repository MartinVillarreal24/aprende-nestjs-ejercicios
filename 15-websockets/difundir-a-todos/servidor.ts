import { WebSocketServer } from 'ws';

// Starts a WebSocket server on a free port of this machine.
export function crearServidor(): WebSocketServer {
  const servidor = new WebSocketServer({ host: '127.0.0.1', port: 0 });

  servidor.on('connection', (socket) => {
    socket.on('message', (datos) => {
      // TODO: send this message to every OTHER client that is connected and open.
      // `servidor.clients` is the set of connected sockets.
    });
  });

  return servidor;
}
