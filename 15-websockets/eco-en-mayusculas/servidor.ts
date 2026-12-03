import { WebSocketServer } from 'ws';

// Starts a WebSocket server on a free port of this machine.
export function crearServidor(): WebSocketServer {
  const servidor = new WebSocketServer({ host: '127.0.0.1', port: 0 });

  servidor.on('connection', (socket) => {
    // TODO: when this client sends a message, answer it with the same text in capitals.
  });

  return servidor;
}
