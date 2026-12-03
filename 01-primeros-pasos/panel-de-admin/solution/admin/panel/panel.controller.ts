import { Controller, Get } from '@nestjs/common';

// Exercise: `nest g co admin/panel` writes the controller inside src/admin/panel,
// but the route it declares is only /panel. Make the route /admin/panel.
@Controller('admin/panel')
export class PanelController {
  @Get()
  ver(): string {
    return 'Panel de administración';
  }
}
