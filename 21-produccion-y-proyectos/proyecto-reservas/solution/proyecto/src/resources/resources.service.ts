import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, between, eq } from 'drizzle-orm';
import { Clock } from '../clock.js';
import type { Database } from '../db/database.js';
import { bookings, resources } from '../db/schema.js';
import { localToUtc } from './zoned-time.js';

export type NewResource = typeof resources.$inferInsert;

@Injectable()
export class ResourcesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly clock: Clock,
  ) {}

  list() {
    return this.db.select().from(resources).where(eq(resources.active, true));
  }

  async get(id: number) {
    const [resource] = await this.db.select().from(resources).where(eq(resources.id, id));
    if (!resource) throw new NotFoundException('Recurso no encontrado');
    return resource;
  }

  async create(input: NewResource) {
    const [resource] = await this.db.insert(resources).values(input).returning();
    return resource;
  }

  // The slots of one local day, free or taken. It is a hint: the booking decides.
  async availability(id: number, date: string) {
    const resource = await this.get(id);
    const slotMs = resource.slotMinutes * 60_000;
    const starts: number[] = [];
    for (let minute = resource.opensAtMinute; minute + resource.slotMinutes <= resource.closesAtMinute; minute += resource.slotMinutes) {
      starts.push(localToUtc(resource.timeZone, date, minute));
    }
    if (starts.length === 0) return { resourceId: id, date, slots: [] };

    const taken = await this.db
      .select({ startsAt: bookings.startsAt })
      .from(bookings)
      .where(
        and(
          eq(bookings.resourceId, id),
          eq(bookings.status, 'confirmed'),
          between(bookings.startsAt, starts[0], starts[starts.length - 1]),
        ),
      );
    const takenStarts = new Set(taken.map((row) => row.startsAt));
    const now = this.clock.now();

    return {
      resourceId: id,
      date,
      slots: starts.map((start) => ({
        startsAt: new Date(start).toISOString(),
        endsAt: new Date(start + slotMs).toISOString(),
        available: start > now && !takenStarts.has(start),
      })),
    };
  }
}
