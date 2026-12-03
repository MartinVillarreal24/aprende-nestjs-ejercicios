import { Body, Controller, Patch, Post } from '@nestjs/common';
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserDto,
  type UpdateUserDto,
} from './user.schema.js';

@Controller('users')
export class UsersController {
  @Post()
  create(@Body({ schema: createUserSchema }) dto: CreateUserDto) {
    return dto;
  }

  @Patch()
  update(@Body({ schema: updateUserSchema }) dto: UpdateUserDto) {
    return dto;
  }
}
