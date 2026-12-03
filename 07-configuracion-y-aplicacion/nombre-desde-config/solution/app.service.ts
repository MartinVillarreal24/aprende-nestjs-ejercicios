import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private readonly config: ConfigService) {}

  saludar(): string {
    const nombre = this.config.get<string>('APP_NAME', 'Nest');
    return `Hola desde ${nombre}`;
  }

  claveDeApi(): string {
    return this.config.getOrThrow<string>('API_KEY');
  }
}
