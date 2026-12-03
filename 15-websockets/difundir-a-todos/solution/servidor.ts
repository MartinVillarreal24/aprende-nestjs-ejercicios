import { WebSocket, WebSocketServer } from 'ws';

// Starts a WebSocket server on a free port of this machine.
export function crearServidor(): WebSocketServer {
  const servidor = new WebSocketServer({ host: '127.0.0.1', port: 0 });

  servidor.on('connection', (socket) => {
    socket.on('message', (datos) => {
      for (const otro of servidor.clients) {
        if (otro !== socket && otro.readyState === WebSocket.OPEN) {
          otro.send(datos.toString());
        }
      }
    });
  });

  return servidor;
}
