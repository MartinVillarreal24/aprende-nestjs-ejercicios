import { ConsoleLogger, Injectable, Module, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.TRANSIENT })
export class AppLogger extends ConsoleLogger {}

@Module({
  providers: [AppLogger],
  exports: [AppLogger],
})
export class LoggerModule {}
