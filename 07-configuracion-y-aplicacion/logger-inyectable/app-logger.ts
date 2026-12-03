import { ConsoleLogger, Injectable, Module } from '@nestjs/common';

// Exercise: every class that injects AppLogger must receive its OWN instance,
// so that setContext() in one class does not change the context of another.
@Injectable()
export class AppLogger extends ConsoleLogger {}

// Exercise: other modules must be able to inject AppLogger from LoggerModule.
@Module({
  providers: [AppLogger],
})
export class LoggerModule {}
