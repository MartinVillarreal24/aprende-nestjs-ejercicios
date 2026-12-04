import type { Client } from '@libsql/client';

// Exercise: each method changes the `tareas` table (id, titulo, hecha) with SQL.
// Always pass the values as parameters (`?` and args): never paste the
// user's text inside the statement.
export class RepositorioDeTareas {
  constructor(private readonly cliente: Client) {}

  // Insert a task that is not done (hecha = 0) and return its id.
  async agregar(titulo: string): Promise<number> {
    const resultado = await this.cliente.execute({
      sql: 'INSERT INTO tareas (titulo, hecha) VALUES (?, 0)',
      args: [titulo],
    });
    return Number(resultado.lastInsertRowid);
  }

  // Set hecha = 1 on the task. Return true if it existed and false if not.
  async completar(id: number): Promise<boolean> {
    const resultado = await this.cliente.execute({
      sql: 'UPDATE tareas SET hecha = 1 WHERE id = ?',
      args: [id],
    });
    return resultado.rowsAffected > 0;
  }

  // Delete the task. Return how many rows were deleted (0 or 1).
  async borrar(id: number): Promise<number> {
    const resultado = await this.cliente.execute({
      sql: 'DELETE FROM tareas WHERE id = ?',
      args: [id],
    });
    return resultado.rowsAffected;
  }
}
