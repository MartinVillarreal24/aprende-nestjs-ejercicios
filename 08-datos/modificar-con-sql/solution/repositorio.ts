import type { Client } from '@libsql/client';

// Cada método modifica la tabla `tareas` (id, titulo, hecha) con SQL.
// Usa siempre parámetros (`?` y args) para los valores: nunca pegues el
// texto del usuario dentro de la sentencia.
export class RepositorioDeTareas {
  constructor(private readonly cliente: Client) {}

  // Inserta una tarea sin hacer (hecha = 0) y devuelve su id.
  async agregar(titulo: string): Promise<number> {
    const resultado = await this.cliente.execute({
      sql: 'INSERT INTO tareas (titulo, hecha) VALUES (?, 0)',
      args: [titulo],
    });
    return Number(resultado.lastInsertRowid);
  }

  // Pone hecha = 1 en la tarea. Devuelve true si existía y false si no.
  async completar(id: number): Promise<boolean> {
    const resultado = await this.cliente.execute({
      sql: 'UPDATE tareas SET hecha = 1 WHERE id = ?',
      args: [id],
    });
    return resultado.rowsAffected > 0;
  }

  // Borra la tarea. Devuelve cuántas filas se borraron (0 o 1).
  async borrar(id: number): Promise<number> {
    const resultado = await this.cliente.execute({
      sql: 'DELETE FROM tareas WHERE id = ?',
      args: [id],
    });
    return resultado.rowsAffected;
  }
}
