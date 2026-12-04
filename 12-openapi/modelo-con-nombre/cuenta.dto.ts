import { ApiProperty } from '@nestjs/swagger';

export class CuentaEntity {
  @ApiProperty()
  id: number;

  @ApiProperty()
  email: string;

  @ApiProperty()
  claveInterna: string;
}
