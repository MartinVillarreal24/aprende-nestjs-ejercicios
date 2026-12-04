import { Body, Controller, Injectable, MessageEvent, Post, Sse } from '@nestjs/common';
import { Observable, Subject, defer, finalize, map } from 'rxjs';

@Injectable()
export class AvisosService {
  private readonly canal = new Subject<string>();
  readonly flujo$ = this.canal.asObservable();
  conectados = 0;

  publicar(titulo: string): void {
    this.canal.next(titulo);
  }
}

// Exercise: `GET /avisos` is a Server-Sent Events stream of the titles published with `POST /avisos`.
// Every event must have
// - type `aviso`,
// - an `id` that counts the events of THAT connection as text: '1', '2', ...,
// - `retry: 3000`,
// - data `{ titulo }`.
// And `AvisosService.conectados` must equal the number of clients connected right now: add one when
// a client subscribes and subtract one when it leaves (for whatever reason).
@Controller('avisos')
export class AvisosController {
  constructor(private readonly avisos: AvisosService) {}

  @Post()
  publicar(@Body('titulo') titulo: string): { enviado: boolean } {
    this.avisos.publicar(titulo);
    return { enviado: true };
  }

  @Sse()
  flujo(): Observable<MessageEvent> {
    return defer(() => {
      this.avisos.conectados++;
      return this.avisos.flujo$;
    }).pipe(
      map((titulo, indice) => ({ type: 'aviso', id: String(indice + 1), retry: 3000, data: { titulo } })),
      finalize(() => {
        this.avisos.conectados--;
      }),
    );
  }
}
