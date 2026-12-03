import { Controller } from '@nestjs/common';

// Exercise: this is what `nest g controller tareas` leaves you.
// Inject TareasService and answer GET /tareas with the list it returns.
@Controller('tareas')
export class TareasController {}
