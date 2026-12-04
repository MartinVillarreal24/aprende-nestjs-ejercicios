export interface Env {
  // Where the Nest application lives, for example "https://api.ejemplo.com".
  API_ORIGIN: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const destino = new URL(url.pathname + url.search, env.API_ORIGIN);
      return fetch(new Request(destino, request));
    }

    if (url.pathname === '/ping') return new Response('pong');
    return new Response('No encontrado', { status: 404 });
  },
};
