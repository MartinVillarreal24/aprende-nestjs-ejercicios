import {
  Controller,
  createParamDecorator,
  Delete,
  Get,
  HttpCode,
  Injectable,
  Module,
  NotFoundException,
  Param,
  PayloadTooLargeException,
  Post,
  Res,
  StreamableFile,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectDisk, InMemoryDisk, StorageDisk, StorageModule, uploadToDisk } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import { randomUUID } from 'node:crypto';

export const CUOTA_BYTES = 5000;
export const MAXIMO_POR_ARCHIVO = 2000;

// The disk the service writes to. Exported so tests can look inside.
export const disco = new InMemoryDisk();

// Stand-in for the JWT guard of section 9: the user comes from the `x-user` header.
export const UsuarioActual = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const usuario = ctx.switchToHttp().getRequest().headers['x-user'];
  if (typeof usuario !== 'string' || usuario === '') {
    throw new UnauthorizedException('Envía la cabecera x-user');
  }
  return usuario;
});

export interface Archivo {
  id: string;
  propietario: string;
  clave: string;
  nombre: string;
  tipo: string;
  tamano: number;
}

@Injectable()
export class ArchivosRepositorio {
  private readonly archivos = new Map<string, Archivo>();

  agregar(archivo: Omit<Archivo, 'id'>): Archivo {
    const guardado = { id: randomUUID(), ...archivo };
    this.archivos.set(guardado.id, guardado);
    return guardado;
  }

  buscar(propietario: string, id: string): Archivo | undefined {
    const archivo = this.archivos.get(id);
    return archivo?.propietario === propietario ? archivo : undefined;
  }

  listar(propietario: string): Archivo[] {
    return [...this.archivos.values()].filter((a) => a.propietario === propietario);
  }

  quitar(id: string): void {
    this.archivos.delete(id);
  }

  usadoPor(propietario: string): number {
    return this.listar(propietario).reduce((suma, a) => suma + a.tamano, 0);
  }
}

@Controller('archivos')
export class ArchivosController {
  constructor(
    private readonly repositorio: ArchivosRepositorio,
    @InjectDisk('archivos') private readonly almacen: StorageDisk,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('archivo', {
      storage: uploadToDisk({ disk: 'archivos', contentTypes: ['image/png', 'image/jpeg', 'application/pdf'] }),
      limits: { fileSize: MAXIMO_POR_ARCHIVO, files: 1 },
      defParamCharset: 'utf8',
    }),
  )
  async subir(@UsuarioActual() usuario: string, @UploadedFile() archivo: StoredUpload) {
    if (this.repositorio.usadoPor(usuario) + archivo.size > CUOTA_BYTES) {
      await this.almacen.delete(archivo.key);
      throw new PayloadTooLargeException('Cuota de almacenamiento superada');
    }
    const guardado = this.repositorio.agregar({
      propietario: usuario,
      clave: archivo.key,
      nombre: archivo.originalname,
      tipo: archivo.contentType,
      tamano: archivo.size,
    });
    return { id: guardado.id, nombre: guardado.nombre, tipo: guardado.tipo, tamano: guardado.tamano };
  }

  @Get()
  listar(@UsuarioActual() usuario: string) {
    return this.repositorio.listar(usuario).map(({ id, nombre, tamano }) => ({ id, nombre, tamano }));
  }

  // Exercise: send the stored bytes as a download.
  // - 404 when the file does not exist or belongs to another user.
  // - Content-Type is the stored type, Content-Length its size.
  // - Content-Disposition: attachment; filename*=UTF-8''<name encoded with encodeURIComponent>
  // - X-Content-Type-Options: nosniff
  // Do it with StreamableFile over the stream the disk returns (this.almacen.get(clave).body).
  @Get(':id/contenido')
  async contenido(
    @UsuarioActual() usuario: string,
    @Param('id') id: string,
    @Res({ passthrough: true }) res: { setHeader(nombre: string, valor: string): void },
  ) {
    const archivo = this.repositorio.buscar(usuario, id);
    if (!archivo) throw new NotFoundException();
    const descarga = await this.almacen.get(archivo.clave);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return new StreamableFile(descarga.body, {
      type: archivo.tipo,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(archivo.nombre)}`,
      length: archivo.tamano,
    });
  }

  @Delete(':id')
  @HttpCode(204)
  async borrar(@UsuarioActual() usuario: string, @Param('id') id: string) {
    const archivo = this.repositorio.buscar(usuario, id);
    if (!archivo) throw new NotFoundException();
    this.repositorio.quitar(archivo.id);
    await this.almacen.delete(archivo.clave);
  }
}

@Module({
  imports: [StorageModule.forRoot({ default: 'archivos', disks: { archivos: disco } })],
  controllers: [ArchivosController],
  providers: [ArchivosRepositorio],
})
export class ArchivosModule {}
