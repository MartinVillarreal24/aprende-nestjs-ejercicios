export interface Env {
  // Where the Nest application lives, for example "https://api.ejemplo.com".
  API_ORIGIN: string;
}

// Exercise: a Worker that sits in front of a Nest application.
// - Requests whose path starts with /api/ go to API_ORIGIN, with the same path,
//   query string, method, headers and body; the origin's response is returned as it is.
// - GET /ping is answered here with the text "pong", without calling the origin.
// - Anything else is a 404 with the text "No encontrado", also without calling the origin.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return new Response('Pendiente', { status: 501 });
  },
};
