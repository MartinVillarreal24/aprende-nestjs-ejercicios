import { IsEmail, IsInt, IsOptional, IsString, MinLength, Min } from 'class-validator';

// Exercise: add validation rules to RegisterDto.
// - email: a valid email address
// - password: text with at least 8 characters
// - age: optional; when present, a whole number of at least 18
export class RegisterDto {
  email: string;

  password: string;

  age?: number;
}
