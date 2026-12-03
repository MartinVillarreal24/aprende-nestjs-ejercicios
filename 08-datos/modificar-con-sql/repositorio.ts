import type { Client } from '@libsql/client';

// Cada método modifica la tabla `tareas` (id, titulo, hecha) con SQL.
// Usa siempre parámetros (`?` y args) para los valores: nunca pegues el
// texto del usuario dentro de la sentencia.
export class RepositorioDeTareas {
  constructor(private readonly cliente: Client) {}

  // Inserta una tarea sin hacer (hecha = 0) y devuelve su id.
  async agregar(titulo: string): Promise<number> {
    return 0;
  }

  // Pone hecha = 1 en la tarea. Devuelve true si existía y false si no.
  async completar(id: number): Promise<boolean> {
    return false;
  }

  // Borra la tarea. Devuelve cuántas filas se borraron (0 o 1).
  async borrar(id: number): Promise<number> {
    return -1;
  }
}
