import { Controller } from '@nestjs/common';

interface Tarea {
  id: number;
  titulo: string;
}

// Exercise: port this Express app to Nest.
//   app.get("/tareas", (req, res) => res.json(tareas));
//   app.post("/tareas", (req, res) => { ...; res.status(201).json(tarea); });
@Controller('tareas')
export class TareasController {
  private readonly tareas: Tarea[] = [{ id: 1, titulo: 'Aprender Nest' }];
}
