import { Controller, Get, Query } from '@nestjs/common';
import { listQuerySchema, type ListQuery } from './list-query.schema.js';

@Controller('products')
export class ProductsController {
  @Get()
  findAll(@Query({ schema: listQuerySchema }) query: ListQuery) {
    return {
      page: query.page,
      limit: query.limit,
      search: query.search ?? null,
      tipoPage: typeof query.page,
    };
  }
}
