// Exercise: write each query as SQL text. The table is called `tareas` and has the
// columns id, titulo, hecha (0 or 1) and prioridad (a number from 1 to 5).
export const consultas = {
  // Every column of every task, ordered by id.
  todas: 'SELECT 1',

  // Only the title of the tasks that are not done (hecha = 0), from the most urgent
  // (prioridad 1) to the least, and by id when the priority is the same.
  pendientes: 'SELECT 1',

  // A single row with a column called `total`: how many tasks there are.
  total: 'SELECT 1',

  // One row per priority with the columns `prioridad` and `cuantas`
  // (how many tasks have that priority), ordered by priority.
  porPrioridad: 'SELECT 1',
};
