import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { z } from 'zod';
import { Roles, RolesGuard } from '../auth/roles.js';
import { ResourcesService } from './resources.service.js';
import { isIanaZone } from './zoned-time.js';

const createResourceSchema = z
  .strictObject({
    name: z.string().min(1),
    timeZone: z.string().refine(isIanaZone, 'Usa un nombre IANA como Europe/Madrid, no un desfase'),
    opensAtMinute: z.number().int().min(0).max(1440),
    closesAtMinute: z.number().int().min(0).max(1440),
    slotMinutes: z.number().int().min(1),
  })
  .refine((value) => value.opensAtMinute < value.closesAtMinute, {
    path: ['closesAtMinute'],
    message: 'Debe cerrar después de abrir',
  });
type CreateResource = z.infer<typeof createResourceSchema>;

const availabilityQuerySchema = z.object({ date: z.iso.date() });
type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resources: ResourcesService) {}

  @Public()
  @Get()
  list() {
    return this.resources.list();
  }

  @Public()
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.resources.get(id);
  }

  @Roles('staff')
  @UseGuards(RolesGuard)
  @Post()
  create(@Body({ schema: createResourceSchema }) body: CreateResource) {
    return this.resources.create(body);
  }

  @Public()
  @Get(':id/availability')
  availability(@Param('id', ParseIntPipe) id: number, @Query({ schema: availabilityQuerySchema }) query: AvailabilityQuery) {
    return this.resources.availability(id, query.date);
  }
}
