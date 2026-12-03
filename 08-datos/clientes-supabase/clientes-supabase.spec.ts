import { beforeEach, describe, expect, it } from 'vitest';
import { SupabaseService, type OpcionesDeCliente } from './supabase.service.js';

interface Llamada {
  url: string;
  clave: string;
  opciones: OpcionesDeCliente;
}

describe('clientes-supabase: SupabaseService', () => {
  let llamadas: Llamada[];
  let servicio: SupabaseService;

  beforeEach(() => {
    llamadas = [];
    servicio = new SupabaseService(
      { url: 'http://127.0.0.1:54321', secretKey: 'clave-secreta', publishableKey: 'clave-publica' },
      (url, clave, opciones) => {
        llamadas.push({ url, clave, opciones });
        return { cliente: llamadas.length };
      },
    );
  });

  it('admin usa la clave secreta y no guarda sesiones', () => {
    const cliente = servicio.admin;

    expect(cliente, 'admin debería devolver lo que devuelve crearCliente.').toEqual({ cliente: 1 });
    expect(llamadas[0]?.clave, 'El cliente admin debería usar la clave secreta (secretKey).').toBe('clave-secreta');
    expect(llamadas[0]?.url, 'El cliente debería usar la url de la configuración.').toBe('http://127.0.0.1:54321');
    expect(
      llamadas[0]?.opciones.auth,
      'El cliente admin debería crearse con auth: { persistSession: false, autoRefreshToken: false }.',
    ).toEqual({ persistSession: false, autoRefreshToken: false });
  });

  it('forUser() usa la clave pública y el token de la persona', () => {
    servicio.forUser('abc.def.ghi');

    expect(llamadas[0]?.clave, 'forUser() debería usar la clave pública (publishableKey), nunca la secreta.').toBe('clave-publica');
    expect(
      llamadas[0]?.opciones.global?.headers,
      'forUser() debería enviar la cabecera Authorization con el valor "Bearer abc.def.ghi".',
    ).toEqual({ Authorization: 'Bearer abc.def.ghi' });
    expect(
      llamadas[0]?.opciones.auth,
      'forUser() también debería crearse sin guardar sesiones.',
    ).toEqual({ persistSession: false, autoRefreshToken: false });
  });

  it('cada llamada a forUser() crea un cliente nuevo', () => {
    servicio.forUser('uno');
    servicio.forUser('dos');

    expect(llamadas, 'Cada persona necesita su propio cliente: forUser() debería llamar a crearCliente cada vez.').toHaveLength(2);
  });
});
