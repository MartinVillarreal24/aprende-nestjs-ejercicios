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

  /** Runs on app.listen(): registers this server under its name. */
  listen(callback: () => void) {
    servidores.set(this.nombre, this);
    callback();
  }

  /** Runs on app.close(): removes this server. */
  close() {
    servidores.delete(this.nombre);
  }

  on(): never {
    throw new Error('Method not implemented.');
  }

  unwrap<T = never>(): T {
    throw new Error('Method not implemented.');
  }

  /** Called by the client for a request: finds the handler, runs it and answers through `respond`. */
  async recibir(pattern: string, packet: ReadPacket, respond: (packet: WritePacket) => void): Promise<void> {
    const handler = this.getHandlerByPattern(pattern);
    if (!handler) {
      respond({ err: 'There is no matching message handler defined in the remote service.' });
      return;
    }
    const resultado = await handler(packet.data, new BaseRpcContext([pattern]));
    this.send(this.transformToObservable(resultado), respond);
  }

  /** Called by the client for an event: no answer travels back. */
  async recibirEvento(pattern: string, packet: ReadPacket): Promise<void> {
    await this.handleEvent(pattern, packet, new BaseRpcContext([pattern]));
  }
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

  /** send(): hands the packet to the server, which answers through `callback`. */
  protected publish(packet: ReadPacket, callback: (packet: WritePacket) => void): () => void {
    try {
      void this.servidor().recibir(this.normalizePattern(packet.pattern), packet, callback);
    } catch (error) {
      callback({ err: error });
    }
    return () => {};
  }

  /** emit(): hands the packet to the server; nothing comes back. */
  protected async dispatchEvent(packet: ReadPacket): Promise<any> {
    await this.servidor().recibirEvento(this.normalizePattern(packet.pattern), packet);
  }
}
