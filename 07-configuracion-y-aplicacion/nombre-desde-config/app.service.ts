import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private readonly config: ConfigService) {}

  // Exercise: return "Hola desde <APP_NAME>", where APP_NAME comes from the
  // configuration. When APP_NAME is not defined, use "Nest".
  saludar(): string {
    return 'Hello World!';
  }

  // Exercise: return the value of API_KEY. It is required: if it is not
  // defined, the call must throw instead of returning undefined.
  claveDeApi(): string {
    return '';
  }
}
