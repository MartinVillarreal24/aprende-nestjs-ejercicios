import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './db/database.js';

@Module({
  imports: [DatabaseModule, AuthModule],
})
export class AppModule {}
