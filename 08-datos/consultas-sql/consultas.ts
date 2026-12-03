// Escribe cada consulta como texto SQL. La tabla se llama `tareas` y tiene las
// columnas id, titulo, hecha (0 o 1) y prioridad (un número del 1 al 5).
export const consultas = {
  // Todas las columnas de todas las tareas, ordenadas por id.
  todas: 'SELECT 1',

  // Solo el título de las tareas sin hacer (hecha = 0), de la más urgente
  // (prioridad 1) a la menos, y a igual prioridad por id.
  pendientes: 'SELECT 1',

  // Una sola fila con una columna llamada `total`: cuántas tareas hay.
  total: 'SELECT 1',

  // Una fila por prioridad con las columnas `prioridad` y `cuantas`
  // (cuántas tareas tienen esa prioridad), ordenadas por prioridad.
  porPrioridad: 'SELECT 1',
};
