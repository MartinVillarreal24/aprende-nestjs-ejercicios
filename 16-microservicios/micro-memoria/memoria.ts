import {
  BaseRpcContext,
  ClientProxy,
  type CustomTransportStrategy,
  type ReadPacket,
  Server,
  type WritePacket,
} from '@nestjs/microservices';

/** The "network" of this transport: the servers that are listening, by name. */
const servidores = new Map<string, MemoriaServer>();

export class MemoriaServer extends Server implements CustomTransportStrategy {
  constructor(private readonly nombre: string) {
    super();
  }

  /** Runs on app.listen(). TODO: register this server in `servidores` under its name, then call the callback. */
  listen(callback: () => void) {
    callback();
  }

  /** Runs on app.close(). TODO: remove this server from `servidores`. */
  close() {}

  on(): never {
    throw new Error('Method not implemented.');
  }

  unwrap<T = never>(): T {
    throw new Error('Method not implemented.');
  }

  /**
   * Called by the client for a request. TODO:
   *  - find the handler with this.getHandlerByPattern(pattern); if there is none, answer
   *    respond({ err: 'There is no matching message handler defined in the remote service.' }) and stop
   *  - run it: await handler(packet.data, new BaseRpcContext([pattern]))
   *  - turn the result into a stream with this.transformToObservable(...) and send it with this.send(stream, respond)
   */
  async recibir(pattern: string, packet: ReadPacket, respond: (packet: WritePacket) => void): Promise<void> {}

  /** Called by the client for an event. TODO: this.handleEvent(pattern, packet, new BaseRpcContext([pattern])). */
  async recibirEvento(pattern: string, packet: ReadPacket): Promise<void> {}
}

export class MemoriaClient extends ClientProxy {
  constructor(private readonly options: { nombre: string }) {
    super();
  }

  async connect() {}

  async close() {}

  unwrap<T = never>(): T {
    throw new Error('Method not implemented.');
  }

  private servidor(): MemoriaServer {
    const servidor = servidores.get(this.options.nombre);
    if (!servidor) {
      throw new Error(`Nobody is listening on "${this.options.nombre}"`);
    }
    return servidor;
  }

  /**
   * send(): TODO call this.servidor().recibir(this.normalizePattern(packet.pattern), packet, callback).
   * If there is no server, answer callback({ err: error }). Return a teardown function (it can do nothing).
   */
  protected publish(packet: ReadPacket, callback: (packet: WritePacket) => void): () => void {
    return () => {};
  }

  /** emit(): TODO call this.servidor().recibirEvento(this.normalizePattern(packet.pattern), packet). */
  protected async dispatchEvent(packet: ReadPacket): Promise<any> {}
}
