// The function that creates a Supabase client. In a real application it is
// `createClient` from @supabase/supabase-js; here only its shape matters.
export interface OpcionesDeCliente {
  auth: { persistSession: boolean; autoRefreshToken: boolean };
  global?: { headers: Record<string, string> };
}

export type CrearCliente = (url: string, clave: string, opciones: OpcionesDeCliente) => unknown;

export interface ConfiguracionSupabase {
  url: string;
  secretKey: string;
  publishableKey: string;
}

export class SupabaseService {
  constructor(
    private readonly configuracion: ConfiguracionSupabase,
    private readonly crearCliente: CrearCliente,
  ) {}

  // Exercise: the server client: it uses the secret key (it skips the row-level
  // access rules). It must never keep sessions: persistSession and
  // autoRefreshToken set to false.
  get admin(): unknown {
    throw new Error('Pendiente: implementa admin');
  }

  // Exercise: a client that acts as a person: it uses the public key (publishableKey)
  // and sends the person's token in the Authorization header as `Bearer <token>`.
  // Also without keeping sessions.
  forUser(token: string): unknown {
    throw new Error('Pendiente: implementa forUser()');
  }
}
