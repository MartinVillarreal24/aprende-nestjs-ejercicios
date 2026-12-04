import type { Client } from '@libsql/client';

// Exercise: each method changes the `tareas` table (id, titulo, hecha) with SQL.
// Always pass the values as parameters (`?` and args): never paste the
// user's text inside the statement.
export class RepositorioDeTareas {
  constructor(private readonly cliente: Client) {}

  // Insert a task that is not done (hecha = 0) and return its id.
  async agregar(titulo: string): Promise<number> {
    return 0;
  }

  // Set hecha = 1 on the task. Return true if it existed and false if not.
  async completar(id: number): Promise<boolean> {
    return false;
  }

  // Delete the task. Return how many rows were deleted (0 or 1).
  async borrar(id: number): Promise<number> {
    return -1;
  }
}
