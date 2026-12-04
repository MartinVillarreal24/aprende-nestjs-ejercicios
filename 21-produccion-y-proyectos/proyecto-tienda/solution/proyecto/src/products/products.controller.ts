import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Roles, RolesGuard } from '../auth/roles.js';
import {
  createProductSchema,
  ProductsService,
  updateProductSchema,
  type CreateProduct,
  type UpdateProduct,
} from './products.service.js';

@Controller('products')
@UseGuards(RolesGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  list() {
    return this.products.list();
  }

  @Public()
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.products.get(id);
  }

  @Roles('staff')
  @Post()
  create(@Body({ schema: createProductSchema }) body: CreateProduct) {
    return this.products.create(body);
  }

  @Roles('staff')
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body({ schema: updateProductSchema }) body: UpdateProduct) {
    return this.products.update(id, body);
  }
}
