import { InMemoryDisk, StorageModule } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AvataresService } from './avatares.service.js';

// InMemoryDisk has the same interface as a local or S3 disk, but lives
// in memory: the tests touch neither the disk nor the network.
describe('guardar-avatares', () => {
  let disco: InMemoryDisk;
  let servicio: AvataresService;

  beforeEach(async () => {
    disco = new InMemoryDisk({ publicUrl: 'https://cdn.ejemplo.test/archivos' });
    const moduleRef = await Test.createTestingModule({
      imports: [StorageModule.forRoot({ default: 'publico', disks: { publico: disco } })],
      providers: [AvataresService],
    }).compile();
    servicio = moduleRef.get(AvataresService);
  });

  it('guardar() escribe el archivo y devuelve su URL pública', async () => {
    const url = await servicio.guardar(7, Buffer.from('imagen'));

    expect(disco.keys(), 'El archivo debería guardarse con la clave "avatares/7.png".').toEqual(['avatares/7.png']);
    expect(url, 'guardar() debería devolver la URL pública del archivo (disco.url(clave)).').toBe('https://cdn.ejemplo.test/archivos/avatares/7.png');
    expect((await disco.stat('avatares/7.png')).contentType, 'El tipo de contenido debería ser image/png.').toBe('image/png');
    expect(await disco.getText('avatares/7.png'), 'El contenido guardado debería ser el que se pasó.').toBe('imagen');
  });

  it('tiene() y quitar() consultan y borran', async () => {
    await servicio.guardar(1, Buffer.from('a'));

    expect(await servicio.tiene(1), 'tiene(1) debería ser true tras guardar.').toBe(true);
    expect(await servicio.tiene(2), 'tiene(2) debería ser false: no hay avatar.').toBe(false);

    await servicio.quitar(1);
    await servicio.quitar(2);

    expect(await servicio.tiene(1), 'Tras quitar(1), tiene(1) debería ser false. quitar(2) no debe fallar aunque no exista.').toBe(false);
  });

  it('claves() lista solo los avatares', async () => {
    await servicio.guardar(3, Buffer.from('c'));
    await servicio.guardar(1, Buffer.from('a'));
    await disco.put('otros/leeme.txt', 'no soy un avatar');

    expect(await servicio.claves(), 'claves() debería devolver solo las claves con prefijo "avatares/".').toEqual(['avatares/1.png', 'avatares/3.png']);
  });
});
