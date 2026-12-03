import type { INestApplication } from '@nestjs/common';

// Exercise: the controller already declares schemas with { schema: ... }, but
// nothing validates them yet. Bind the pipe that reads those schemas for the
// whole application. In main.ts you would call configurarApp(app) before
// app.listen().
export function configurarApp(app: INestApplication): void {
  void app;
}
