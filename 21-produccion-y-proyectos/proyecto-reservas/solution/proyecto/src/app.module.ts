import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { DatabaseModule } from './db/database.js';
import { ResourcesModule } from './resources/resources.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, ResourcesModule, BookingsModule],
})
export class AppModule {}
