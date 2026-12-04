import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, gt } from 'drizzle-orm';
import { Clock } from '../clock.js';
import type { Database } from '../db/database.js';
import { bookings } from '../db/schema.js';
import { ResourcesService } from '../resources/resources.service.js';
import { utcToLocal } from '../resources/zoned-time.js';

const DAY = 24 * 60 * 60_000;

function toResponse(booking: typeof bookings.$inferSelect) {
  return {
    id: booking.id,
    resourceId: booking.resourceId,
    userId: booking.userId,
    startsAt: new Date(booking.startsAt).toISOString(),
    endsAt: new Date(booking.endsAt).toISOString(),
    status: booking.status,
  };
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly resources: ResourcesService,
    private readonly clock: Clock,
  ) {}

  async book(userId: number, resourceId: number, startsAtIso: string) {
    const resource = await this.resources.get(resourceId);
    const startsAt = Date.parse(startsAtIso);
    const endsAt = startsAt + resource.slotMinutes * 60_000;
    if (startsAt <= this.clock.now()) throw new BadRequestException('Esa hora ya pasó');

    // The slot must be one the resource really offers, in the resource's own zone.
    const local = utcToLocal(resource.timeZone, startsAt);
    const offset = local.minuteOfDay - resource.opensAtMinute;
    if (offset < 0 || local.minuteOfDay + resource.slotMinutes > resource.closesAtMinute || offset % resource.slotMinutes !== 0) {
      throw new BadRequestException('Esa hora no es un turno de este recurso');
    }

    try {
      const [booking] = await this.db.insert(bookings).values({ resourceId, userId, startsAt, endsAt }).returning();
      return toResponse(booking);
    } catch (error) {
      // Only the one constraint we designed for is a 409; other failures stay 500.
      const cause = (error as { cause?: { extendedCode?: string; message?: string } }).cause;
      if (cause?.extendedCode === 'SQLITE_CONSTRAINT_UNIQUE' && cause.message?.includes('bookings.resource_id')) {
        throw new ConflictException('Ese turno ya está reservado');
      }
      throw error;
    }
  }

  async list(userId: number) {
    const rows = await this.db.select().from(bookings).where(eq(bookings.userId, userId)).orderBy(desc(bookings.startsAt));
    return rows.map(toResponse);
  }

  async get(userId: number, id: number) {
    const [booking] = await this.db
      .select()
      .from(bookings)
      .where(and(eq(bookings.id, id), eq(bookings.userId, userId)));
    if (!booking) throw new NotFoundException('Reserva no encontrada');
    return toResponse(booking);
  }

  async cancel(userId: number, id: number) {
    // One conditional update: mine, still confirmed and more than 24 hours away.
    const [booking] = await this.db
      .update(bookings)
      .set({ status: 'cancelled' })
      .where(
        and(
          eq(bookings.id, id),
          eq(bookings.userId, userId),
          eq(bookings.status, 'confirmed'),
          gt(bookings.startsAt, this.clock.now() + DAY),
        ),
      )
      .returning();
    if (booking) return toResponse(booking);
    await this.get(userId, id); // 404 if it is not mine
    throw new ConflictException('No se puede cancelar: ya está cancelada o falta menos de un día');
  }
}
