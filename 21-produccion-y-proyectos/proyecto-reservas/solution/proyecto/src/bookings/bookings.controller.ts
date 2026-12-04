import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { BookingsService } from './bookings.service.js';

const bookSchema = z.strictObject({
  resourceId: z.number().int().positive(),
  // The offset is required: "2026-12-10T10:00:00" alone is ambiguous.
  startsAt: z.iso.datetime({ offset: true }),
});
type BookBody = z.infer<typeof bookSchema>;

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  book(@CurrentUser() user: User, @Body({ schema: bookSchema }) body: BookBody) {
    return this.bookings.book(user.id, body.resourceId, body.startsAt);
  }

  @Get()
  list(@CurrentUser() user: User) {
    return this.bookings.list(user.id);
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.bookings.get(user.id, id);
  }

  @HttpCode(200)
  @Post(':id/cancel')
  cancel(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.bookings.cancel(user.id, id);
  }
}
