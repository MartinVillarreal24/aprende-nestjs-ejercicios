// Escribe cada consulta como texto SQL. La tabla se llama `tareas` y tiene las
// columnas id, titulo, hecha (0 o 1) y prioridad (un número del 1 al 5).
export const consultas = {
  // Todas las columnas de todas las tareas, ordenadas por id.
  todas: 'SELECT * FROM tareas ORDER BY id',

  // Solo el título de las tareas sin hacer (hecha = 0), de la más urgente
  // (prioridad 1) a la menos, y a igual prioridad por id.
  pendientes:
    'SELECT titulo FROM tareas WHERE hecha = 0 ORDER BY prioridad, id',

  // Una sola fila con una columna llamada `total`: cuántas tareas hay.
  total: 'SELECT COUNT(*) AS total FROM tareas',

  // Una fila por prioridad con las columnas `prioridad` y `cuantas`
  // (cuántas tareas tienen esa prioridad), ordenadas por prioridad.
  porPrioridad:
    'SELECT prioridad, COUNT(*) AS cuantas FROM tareas GROUP BY prioridad ORDER BY prioridad',
};
