import { ApiHideProperty, ApiProperty, ApiResponseProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'Cuenta', description: 'Una cuenta de usuario' })
export class CuentaEntity {
  @ApiResponseProperty()
  id: number;

  @ApiProperty()
  email: string;

  @ApiHideProperty()
  claveInterna: string;
}
