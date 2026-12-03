// La función que crea un cliente de Supabase. En una aplicación real es
// `createClient` de @supabase/supabase-js; aquí solo importa su forma.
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

  // Cliente del servidor: usa la clave secreta (se salta las reglas de acceso
  // a las filas). Nunca debe guardar sesiones: persistSession y
  // autoRefreshToken en false.
  get admin(): unknown {
    return this.crearCliente(this.configuracion.url, this.configuracion.secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  // Cliente que actúa como una persona: usa la clave pública (publishableKey)
  // y envía su token en la cabecera Authorization como `Bearer <token>`.
  // También sin guardar sesiones.
  forUser(token: string): unknown {
    return this.crearCliente(this.configuracion.url, this.configuracion.publishableKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
}
